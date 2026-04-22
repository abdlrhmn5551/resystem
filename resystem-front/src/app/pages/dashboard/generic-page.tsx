import { Card } from '../../components/card';
import { Button } from '../../components/button';

interface GenericPageProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
}

export function GenericPage({ title, description, icon }: GenericPageProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">{title}</h1>
          <p className="text-[var(--muted-foreground)]">{description}</p>
        </div>
        <Button variant="primary">Add New</Button>
      </div>

      <Card className="p-12">
        <div className="text-center">
          {icon && <div className="mb-4">{icon}</div>}
          <h3 className="text-xl font-semibold mb-2">Coming Soon</h3>
          <p className="text-[var(--muted-foreground)]">
            This page is under construction. Full functionality will be available soon.
          </p>
        </div>
      </Card>
    </div>
  );
}
