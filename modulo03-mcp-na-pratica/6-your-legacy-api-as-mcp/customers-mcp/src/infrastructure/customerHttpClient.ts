import type {
  Customer,
  CustomerMutation,
  CustomerUpdate,
} from '../domain/customer.ts';

const REQUEST_TIMEOUT_MS = 5000;

export class CustomerHttpClient {
  private baseUrl: string;
  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async send(path: string, init?: RequestInit): Promise<Response> {
    return fetch(`${this.baseUrl}${path}`, {
      ...init,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  }

  private async parse<T>(res: Response): Promise<T> {
    const body: unknown = await res.json().catch(() => null);
    if (!res.ok) {
      const { message, error } = (body ?? {}) as {
        message?: string;
        error?: string;
      };
      throw new Error(`HTTP ${res.status}: ${message ?? error ?? res.statusText}`);
    }

    return body as T;
  }

  async listCustomers(): Promise<Customer[]> {
    const res = await this.send('/customers');
    return this.parse<Customer[]>(res);
  }

  async createCustomer(customer: Customer) {
    const res = await this.send('/customers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(customer),
    });
    return this.parse<CustomerMutation>(res);
  }

  async getCustomerById(id: string): Promise<Customer | null> {
    const res = await this.send(`/customers/${id}`);
    if (res.status === 404) return null;

    const { id: _id, ...customer } = await this.parse<
      Omit<Customer, '_id'> & { id: string }
    >(res);
    return { _id, ...customer };
  }

  async updateCustomer(customer: CustomerUpdate) {
    const { _id, ...remaining } = customer;
    const res = await this.send(`/customers/${_id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(remaining),
    });

    return this.parse<CustomerMutation>(res);
  }

  async deleteCustomer(id: string): Promise<CustomerMutation> {
    const res = await this.send(`/customers/${id}`, {
      method: 'DELETE',
    });

    return this.parse<CustomerMutation>(res);
  }
}
