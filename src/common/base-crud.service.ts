import { NotFoundException } from '@nestjs/common';
import { DeepPartial, FindOptionsWhere, Repository } from 'typeorm';
import { Paginated, PaginationQueryDto } from './dto/pagination.dto';

/**
 * Generic CRUD service that most feature modules can extend to avoid
 * rewriting the same list/find/create/update/remove boilerplate.
 * Override methods in the subclass whenever a feature needs custom logic
 * (joins, filters, business rules) instead of forcing everything through here.
 */
export abstract class BaseCrudService<T extends { id: string }> {
  protected constructor(protected readonly repository: Repository<T>) {}

  async findAll(query: PaginationQueryDto): Promise<Paginated<T>> {
    const { page, limit, sortBy, sortOrder } = query;
    const [data, total] = await this.repository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      order: sortBy ? ({ [sortBy]: sortOrder ?? 'ASC' } as any) : undefined,
    });

    return {
      data,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOneOrFail(id: string): Promise<T> {
    const entity = await this.repository.findOne({
      where: { id } as FindOptionsWhere<T>,
    });
    if (!entity) {
      throw new NotFoundException(`Entity with id "${id}" not found`);
    }
    return entity;
  }

  async create(data: DeepPartial<T>): Promise<T> {
    const entity = this.repository.create(data);
    return this.repository.save(entity);
  }

  async update(id: string, data: DeepPartial<T>): Promise<T> {
    await this.findOneOrFail(id);
    await this.repository.update(id, data as any);
    return this.findOneOrFail(id);
  }

  async remove(id: string): Promise<void> {
    const entity = await this.findOneOrFail(id);
    await this.repository.softRemove(entity as any);
  }
}
