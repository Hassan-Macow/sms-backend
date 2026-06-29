import { ParentStatus } from '../enums/parent-status.enum';
import { ParentDocument } from '../schemas/parent.schema';
import { EmergencyContactInput, ParentFilter } from './parent-filter.interface';
import { ParentPagination } from './parent-pagination.interface';

export interface CreateParentInput {
  userId: string;
  occupation?: string | null;
  address?: string | null;
  emergencyContacts?: EmergencyContactInput[];
  studentIds?: string[];
  status?: ParentStatus;
}

export interface UpdateParentInput {
  occupation?: string | null;
  address?: string | null;
  emergencyContacts?: EmergencyContactInput[];
  studentIds?: string[];
  status?: ParentStatus;
}

export interface ParentRepositoryPort {
  create(input: CreateParentInput): Promise<ParentDocument>;
  findById(id: string): Promise<ParentDocument | null>;
  findByUserId(userId: string): Promise<ParentDocument | null>;
  findByIds(ids: string[]): Promise<ParentDocument[]>;
  findMany(filter: ParentFilter, pagination: ParentPagination): Promise<ParentDocument[]>;
  count(filter: ParentFilter): Promise<number>;
  updateById(id: string, input: UpdateParentInput): Promise<ParentDocument | null>;
  deleteById(id: string): Promise<void>;
}
