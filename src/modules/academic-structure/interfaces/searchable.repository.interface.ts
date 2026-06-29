export interface SearchableRepository<TCreate, TUpdate, TEntity, TFilter, TPagination> {
  create(input: TCreate): Promise<TEntity>;
  findById(id: string): Promise<TEntity | null>;
  findMany(filter: TFilter, pagination: TPagination): Promise<TEntity[]>;
  count(filter: TFilter): Promise<number>;
  updateById(id: string, input: TUpdate): Promise<TEntity | null>;
  deleteById(id: string): Promise<void>;
}
