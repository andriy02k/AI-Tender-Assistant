export interface ProzorroTender {
  id: string;
  tenderID?: string;
  title?: string;
  description?: string;
  procuringEntity?: {
    name?: string;
  };
  value?: {
    amount?: number;
    currency?: string;
  };
  status?: string;
  datePublished?: string;
  tenderPeriod?: {
    endDate?: string;
  };
  [key: string]: unknown;
}

export interface ProzorroFeed {
  data: Array<{
    id: string;
  }>;
}
