import { useParams } from "react-router-dom";
import { Card } from "@/components/ui/card";

export default function PaperPage() {
  const { subject } = useParams();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold capitalize">
        {subject} Previous Year Papers
      </h1>

      <Card className="p-6 text-center">
        <p className="text-muted-foreground">
          PYQs will load here for <b>{subject}</b>
        </p>
      </Card>
    </div>
  );
}