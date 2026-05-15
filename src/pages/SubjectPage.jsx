import SubjectTabs from '@/components/subject/SubjectTabs';
import { useParams, Outlet } from 'react-router-dom';

export default function SubjectPage() {
  const { name } = useParams();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold capitalize">
          {name}
        </h1>

        <p className="text-muted-foreground mt-1">
          Previous Year Papers, Frequently Asked Questions and Mock Tests
        </p>
      </div>

      <SubjectTabs subject={name} />

      <Outlet />
    </div>
  );
}