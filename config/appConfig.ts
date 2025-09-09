export interface AppConfig {
  editable: boolean;
  name: {
    minLength: number;
    maxLength: number;
  };
  pagination: {
    defaultPageSize: number;
    pageSizeOptions: number[];
  };
  table: {
    expandable: boolean;
    showRowNumbers: boolean;
  };
}

export const appConfig: AppConfig = {
  editable: true,
  name: {
    minLength: 2,
    maxLength: 50
  },
  pagination: {
    defaultPageSize: 10,
    pageSizeOptions: [5, 10, 15, 20, 25]
  },
  table: {
    expandable: true,
    showRowNumbers: true
  }
};
