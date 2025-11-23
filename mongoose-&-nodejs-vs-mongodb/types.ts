export interface Person {
  _id: string;
  name: string;
  age: number;
  favoriteFoods: string[];
  __v?: number; // Version key for Mongoose simulation
}

export enum StepType {
  SETUP = 'setup',
  SCHEMA = 'schema',
  CREATE_INSTANCE = 'create_instance',
  CREATE_MANY = 'create_many',
  FIND = 'find',
  FIND_ONE = 'find_one',
  FIND_BY_ID = 'find_by_id',
  UPDATE_CLASSIC = 'update_classic',
  FIND_ONE_UPDATE = 'find_one_update',
  DELETE_BY_ID = 'delete_by_id',
  REMOVE_MANY = 'remove_many',
  CHAIN_QUERY = 'chain_query'
}

export interface CheckpointStep {
  id: StepType;
  title: string;
  description: string;
  codeSnippet: string;
  explanation: string; // Static explanation
  actionLabel: string;
}

export interface LogEntry {
  id: string;
  timestamp: Date;
  type: 'info' | 'success' | 'error' | 'query';
  message: string;
  details?: any;
}