import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateExpenseDto } from './dto/create-expense.dto';

type ExpenseWithCategory = Prisma.ExpenseGetPayload<{
  include: {
    category: { select: { id: true; name: true } };
  };
}>;

type ExpenseResponse = Omit<ExpenseWithCategory, 'amount'> & {
  amount: string;
};

@Injectable()
export class ExpensesService {
  constructor(private readonly prisma: PrismaService) {}

  private toExpenseResponse(expense: ExpenseWithCategory): ExpenseResponse {
    return {
      ...expense,
      amount: expense.amount.toString(),
    };
  }

  async list(userId: string): Promise<ExpenseResponse[]> {
    const expenses = await this.prisma.expense.findMany({
      where: { userId },
      include: {
        category: { select: { id: true, name: true } },
      },
      orderBy: { expenseDate: 'desc' },
      take: 100,
    });

    return expenses.map((expense) => this.toExpenseResponse(expense));
  }

  async create(userId: string, dto: CreateExpenseDto): Promise<ExpenseResponse> {
    let categoryId = dto.categoryId;

    if (!categoryId) {
      const categoryName = dto.categoryName?.trim();

      if (!categoryName) {
        throw new BadRequestException(
          'Either categoryId or categoryName must be provided',
        );
      }

      const category = await this.prisma.category.upsert({
        where: {
          userId_name: {
            userId,
            name: categoryName,
          },
        },
        update: {},
        create: {
          userId,
          name: categoryName,
        },
      });

      categoryId = category.id;
    }

    const expense = await this.prisma.expense.create({
      data: {
        userId,
        categoryId,
        amount: dto.amount,
        expenseDate: new Date(dto.expenseDate),
        merchant: dto.merchant,
        paymentMethod: dto.paymentMethod,
        upiRef: dto.upiRef,
        notes: dto.notes,
      },
      include: {
        category: { select: { id: true, name: true } },
      },
    });

    return this.toExpenseResponse(expense);
  }

  async remove(userId: string, expenseId: string) {
    const result = await this.prisma.expense.deleteMany({
      where: {
        id: expenseId,
        userId,
      },
    });

    if (result.count === 0) {
      throw new NotFoundException('Expense not found');
    }

    return { deleted: true };
  }
}
