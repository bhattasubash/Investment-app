import { Injectable, Inject, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDepositInput } from '@investment-platform/shared-validators';
import { StorageService } from '../common/storage/storage.interface';
import { ConfigService } from '@nestjs/config';
import { Prisma } from '@prisma/client';

const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';

function base58ToHex(base58: string): string {
  let bytes = [0];
  for (let i = 0; i < base58.length; i++) {
    const char = base58[i];
    let value = BASE58_ALPHABET.indexOf(char);
    if (value === -1) {
      throw new Error('Invalid base58 character');
    }
    let carry = value;
    for (let j = 0; j < bytes.length; j++) {
      carry += bytes[j] * 58;
      bytes[j] = carry & 0xff;
      carry = Math.floor(carry / 256);
    }
    while (carry > 0) {
      bytes.push(carry & 0xff);
      carry = Math.floor(carry / 256);
    }
  }

  // Deal with leading zeros
  for (let i = 0; i < base58.length && base58[i] === '1'; i++) {
    bytes.push(0);
  }

  const hex = Buffer.from(bytes.reverse()).toString('hex');
  return hex.slice(0, 42); // 1 byte prefix + 20 bytes hash
}

function base58ToTvmHex(base58: string): string {
  return base58ToHex(base58).substring(2).toLowerCase();
}

@Injectable()
export class DepositService {
  constructor(
    @Inject(PrismaService) private prisma: PrismaService, // Explicitly inject PrismaService
    @Inject(ConfigService) private configService: ConfigService, // Explicitly inject ConfigService
    @Inject('StorageService') private storageService: any,
  ) {}

  /**
   * Decodes and verifies a TRON transaction using TronGrid API
   */
  private async verifyTronTransaction(txid: string): Promise<{ amount: string; recipient: string }> {
    const nodeEnv = this.configService.get<string>('NODE_ENV') || 'development';
    const enableTxidStub = this.configService.get<string>('ENABLE_TXID_STUB') === 'true';

    // Stub mode safeguard for local/dev/walkthrough testing
    if (nodeEnv !== 'production' && enableTxidStub && txid.startsWith('e2e')) {
      const amountMatch = txid.match(/e2e[a-fA-F0-9]*?([1-9][0-9]*)$/);
      const mockAmount = amountMatch ? amountMatch[1] : '500.00';
      const ourWalletAddress = this.configService.get<string>('DEPOSIT_WALLET_ADDRESS') 
        || 'TXpA6k4t4n8k1Z5n2M1p8k4t4n8k1Z5n2M';
      
      // Use Decimal for precise fixed-decimal arithmetic, even in stub mode
      const decimalAmount = new Prisma.Decimal(mockAmount);
      
      return {
        amount: decimalAmount.toString(),
        recipient: base58ToTvmHex(ourWalletAddress),
      };
    }

    try {
      const response = await fetch('https://api.trongrid.io/wallet/gettransactionbyid', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value: txid }),
      });

      if (!response.ok) {
        throw new Error(`TronGrid responded with status ${response.status}`);
      }

      const tx: any = await response.json();

      if (!tx || !tx.txID) {
        throw new BadRequestException('Transaction not found on the TRON blockchain.');
      }

      // Verify transaction execution success
      const isSuccess = tx.ret && tx.ret[0] && tx.ret[0].contractRet === 'SUCCESS';
      if (!isSuccess) {
        throw new BadRequestException('Transaction failed on-chain.');
      }

      const contract = tx.raw_data && tx.raw_data.contract && tx.raw_data.contract[0];
      if (!contract) {
        throw new BadRequestException('Transaction structure is invalid.');
      }

      if (contract.type !== 'TriggerSmartContract') {
        throw new BadRequestException('Transaction is not a smart contract execution.');
      }

      const val = contract.parameter && contract.parameter.value;
      if (!val) {
        throw new BadRequestException('Transaction parameter values are missing.');
      }

      // Verify contract address matches standard USDT contract address on mainnet (TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t)
      const expectedContract = '41a614f803b6fd780986a42c78ec9c7f77e6ded13c';
      const actualContract = val.contract_address?.toLowerCase();
      if (actualContract !== expectedContract) {
        throw new BadRequestException('Contract address does not match Tether USDT contract.');
      }

      // Parse transfer method and data
      const data = val.data;
      if (!data || typeof data !== 'string' || data.length < 136) {
        throw new BadRequestException('Transaction data parameter is missing or invalid.');
      }

      // method ID check (a9059cbb for transfer(address,uint256))
      if (!data.startsWith('a9059cbb')) {
        throw new BadRequestException('Contract method is not a TRC20 transfer.');
      }

      const recipient = data.substring(32, 72).toLowerCase();
      const rawAmountHex = data.substring(72, 136);
      const rawAmount = BigInt('0x' + rawAmountHex);
      
      // USDT uses 6 decimals — use fixed-decimal arithmetic via Prisma.Decimal
      // Convert BigInt to string, then to Decimal to avoid precision loss from Number conversion
      const amountInSmallestUnit = new Prisma.Decimal(rawAmount.toString());
      const divisor = new Prisma.Decimal('1000000');
      const amountDecimal = amountInSmallestUnit.dividedBy(divisor).toString();

      return {
        amount: amountDecimal,
        recipient,
      };
    } catch (e: any) {
      if (e instanceof BadRequestException) {
        throw e;
      }
      throw new BadRequestException({
        message: 'The blockchain verification API is currently unavailable. Please retry shortly.',
        errorCode: 'ERR_DEP_API_DOWN',
        details: e.message,
      });
    }
  }

  /**
   * Submits a new pending deposit request.
   */
  async createRequest(userId: string, input: CreateDepositInput) {
    if (!input.txid) {
      throw new BadRequestException('Transaction ID (TXID) is required.');
    }

    // 1. Hard check against duplicates
    const existingTx = await this.prisma.deposit.findUnique({
      where: { txid: input.txid },
    });
    if (existingTx) {
      throw new BadRequestException({
        message: 'Transaction ID has already been used.',
        errorCode: 'ERR_DEP_DUPLICATE',
      });
    }

    // 2. Fetch and verify details from blockchain
    const verifiedTx = await this.verifyTronTransaction(input.txid);

    // 3. Confirm recipient matches platform wallet address
    const ourWalletAddress = this.configService.get<string>('DEPOSIT_WALLET_ADDRESS') 
      || 'TXpA6k4t4n8k1Z5n2M1p8k4t4n8k1Z5n2M';
    const ourWalletTvmHex = base58ToTvmHex(ourWalletAddress);

    if (verifiedTx.recipient !== ourWalletTvmHex) {
      throw new BadRequestException('Transaction destination wallet does not match this platform\'s deposit address.');
    }

    // 4. Validate Min deposit amount using the on-chain amount
    // Use Decimal for precise comparison, never floating-point arithmetic
    const verifiedAmountDecimal = new Prisma.Decimal(verifiedTx.amount);
    const minDepositStr = this.configService.get<string>('DEFAULT_MIN_INVESTMENT_USDT') || '100';
    const minDepositDecimal = new Prisma.Decimal(minDepositStr);
    
    if (verifiedAmountDecimal.lessThan(minDepositDecimal)) {
      throw new BadRequestException({
        message: `Minimum deposit amount is ${minDepositDecimal.toString()} USDT. On-chain transaction has only ${verifiedTx.amount} USDT.`,
        errorCode: 'ERR_DEP_MIN_AMOUNT',
      });
    }

    // 5. Create deposit record with verified amount
    const deposit = await this.prisma.deposit.create({
      data: {
        userId,
        amount: verifiedTx.amount, // Verified on-chain amount ONLY
        txid: input.txid,
        transactionReference: input.transactionReference || null,
        status: 'PENDING',
      },
    });

    return {
      id: deposit.id,
      amount: deposit.amount.toString(),
      txid: deposit.txid,
      transactionReference: deposit.transactionReference,
      status: deposit.status,
      createdAt: deposit.createdAt,
    };
  }

  /**
   * Uploads payment proof file and attaches it to the pending deposit request.
   */
  async uploadProof(
    depositId: string,
    userId: string,
    file: { buffer: Buffer; originalname: string; mimetype: string },
  ) {
    const deposit = await this.prisma.deposit.findFirst({
      where: { id: depositId, userId },
    });

    if (!deposit) {
      throw new NotFoundException('Deposit request not found.');
    }

    if (deposit.status !== 'PENDING') {
      throw new BadRequestException({
        message: 'Cannot upload proof for already processed deposit.',
        errorCode: 'ERR_DEP_003',
      });
    }

    // Upload via the storage service abstraction (Local Disk or S3)
    const service = this.storageService as StorageService;
    const proofUrl = await service.upload(file, 'proofs');

    const updatedDeposit = await this.prisma.deposit.update({
      where: { id: depositId },
      data: { proofUrl },
    });

    return {
      id: updatedDeposit.id,
      amount: updatedDeposit.amount.toString(),
      status: updatedDeposit.status,
      proofUrl: updatedDeposit.proofUrl,
    };
  }

  /**
   * Retrieves deposit request history.
   */
  async getHistory(userId: string) {
    const deposits = await this.prisma.deposit.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return deposits.map((d) => ({
      id: d.id,
      amount: d.amount.toString(),
      txid: d.txid,
      transactionReference: d.transactionReference,
      proofUrl: d.proofUrl,
      status: d.status,
      createdAt: d.createdAt,
    }));
  }

  /**
   * Retrieves the platform's public payment address from configuration.
   */
  getPlatformAddress() {
    const walletAddress = this.configService.get<string>('DEPOSIT_WALLET_ADDRESS') 
      || 'TXpA6k4t4n8k1Z5n2M1p8k4t4n8k1Z5n2M'; // Standard placeholder TRC20 address
    return {
      network: 'TRC20',
      address: walletAddress,
      asset: 'USDT',
    };
  }
}
