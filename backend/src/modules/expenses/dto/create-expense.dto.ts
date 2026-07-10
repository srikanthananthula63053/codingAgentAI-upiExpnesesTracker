import {
  IsDateString,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

const paymentMethods = [
  'UPI',
  'CARD',
  'CASH',
  'BANK_TRANSFER',
  'OTHER',
] as const;
export type PaymentMethodValue = (typeof paymentMethods)[number];

export class CreateExpenseDto {
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @IsOptional()
  @IsString()
  categoryName?: string;

  @IsNumber()
  @Min(0.01)
  amount!: number;

  @IsDateString()
  expenseDate!: string;

  @IsString()
  merchant!: string;

  @IsIn(paymentMethods)
  paymentMethod!: PaymentMethodValue;

  @IsOptional()
  @IsString()
  upiRef?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
