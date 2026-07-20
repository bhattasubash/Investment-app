export class ApiResponseDto<T = any> {
  success: boolean;
  message: string;
  data?: T;
  errorCode?: string;
}
