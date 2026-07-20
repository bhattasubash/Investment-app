const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';

function base58ToHex(base58) {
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

// TR7NHqJ72nC3m39K48Z6rr563X19kFC5mg standard USDT contract
console.log('Hex address:', base58ToHex('TR7NHqJ72nC3m39K48Z6rr563X19kFC5mg'));
