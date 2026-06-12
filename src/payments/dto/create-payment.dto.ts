import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsNumber,
  IsString,
  Matches,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class PaymentLineItemDto {
  @ApiProperty()
  @IsString()
  @MaxLength(120)
  label: string;

  @ApiProperty({ description: 'Amount in major currency units (dollars).' })
  @IsNumber()
  @Min(0)
  amount: number;
}

export class CreatePaymentDto {
  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  cardName: string;

  @ApiProperty({ example: '4242 4242 4242 4242' })
  @IsString()
  @Matches(/^[0-9 ]{12,23}$/, { message: 'cardNumber must be 12–19 digits.' })
  cardNumber: string;

  @ApiProperty({ example: '12/28' })
  @IsString()
  @Matches(/^\d{2}\/\d{2}$/, { message: 'expiry must be in MM/YY format.' })
  expiry: string;

  @ApiProperty({ example: '123' })
  @IsString()
  @Matches(/^\d{3,4}$/, { message: 'cvc must be 3–4 digits.' })
  cvc: string;

  @ApiProperty({ type: [PaymentLineItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => PaymentLineItemDto)
  lineItems: PaymentLineItemDto[];
}
