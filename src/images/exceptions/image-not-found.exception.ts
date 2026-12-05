import { HttpException, HttpStatus } from '@nestjs/common';

export class ImageNotFoundException extends HttpException {
  constructor() {
    super('Image not found', HttpStatus.NOT_FOUND);
  }
}
