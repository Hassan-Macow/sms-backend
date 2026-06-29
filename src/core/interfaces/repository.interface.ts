export interface RepositoryInterface<
  TModel,
  TCreateInput = Partial<TModel>,
  TUpdateInput = Partial<TModel>,
> {
  create(input: TCreateInput): Promise<TModel>;
  findAll(): Promise<TModel[]>;
  findById(id: string): Promise<TModel | null>;
  update(id: string, input: TUpdateInput): Promise<TModel | null>;
  delete(id: string): Promise<void>;
}
