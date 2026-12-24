import type { Meta, StoryObj } from '@storybook/angular';
import { DataTableComponent } from './data-table.component';

interface User {
  name: string;
  email: string;
  role: string;
  status: string;
}

const sampleData: User[] = [
  { name: 'Alice', email: 'alice@example.com', role: 'Admin', status: 'Active' },
  { name: 'Bob', email: 'bob@example.com', role: 'Editor', status: 'Active' },
  { name: 'Charlie', email: 'charlie@example.com', role: 'Viewer', status: 'Inactive' },
  { name: 'Diana', email: 'diana@example.com', role: 'Editor', status: 'Active' },
  { name: 'Eve', email: 'eve@example.com', role: 'Admin', status: 'Active' },
];

const meta: Meta<DataTableComponent<User>> = {
  title: 'Core/DataTable',
  component: DataTableComponent,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<DataTableComponent<User>>;

export const Default: Story = {
  args: {
    columns: [
      { key: 'name', label: 'Name', sortable: true },
      { key: 'email', label: 'Email' },
      { key: 'role', label: 'Role', sortable: true },
      { key: 'status', label: 'Status' },
    ],
    data: sampleData,
  },
};

export const Filterable: Story = {
  args: {
    columns: [
      { key: 'name', label: 'Name', sortable: true },
      { key: 'email', label: 'Email' },
      { key: 'role', label: 'Role' },
    ],
    data: sampleData,
    filterable: true,
    filterPlaceholder: 'Filter users...',
  },
};

export const SmallPage: Story = {
  args: {
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'role', label: 'Role' },
    ],
    data: sampleData,
    paginated: true,
    pageSize: 2,
    emptyMessage: 'No users found',
  },
};

export const Selectable: Story = {
  render: (args) => ({
    props: { ...args, selected: new Set<string>(), byEmail: (user: User) => user.email },
    template: `
      <p role="status">{{ selected.size }} selected</p>
      <iu-data-table
        [columns]="columns"
        [data]="data"
        [pageSize]="pageSize"
        [selectable]="true"
        [trackBy]="byEmail"
        [labels]="labels"
        [(selected)]="selected"
      />
    `,
  }),
  args: {
    columns: [
      { key: 'name', label: 'Name', sortable: true },
      { key: 'role', label: 'Role', sortable: true },
      { key: 'status', label: 'Status' },
    ],
    data: sampleData,
    pageSize: 3,
    labels: { selectRow: (user) => `Select ${user.name}` },
  },
};

export const Loading: Story = {
  args: { ...Default.args, data: [], loading: true },
};

export const Empty: Story = {
  args: { ...Default.args, data: [], emptyMessage: 'No users found' },
};

/** Below 600px each row becomes a card; open it on a narrow viewport. */
export const Cards: Story = {
  ...Selectable,
  globals: { viewport: { value: 'mobile1', isRotated: false } },
};
