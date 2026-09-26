import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { listCategories } from "@/lib/admin/inventory";
import { ItemForm } from "@/components/admin/forms";
import { Card, PageTitle } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Add item" };

export default async function NewItemPage() {
  const categories = await listCategories();
  return (
    <div className="max-w-3xl">
      <PageTitle
        back={
          <Link href="/admin/inventory" className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
            <ArrowLeft className="size-4" /> Inventory
          </Link>
        }
        title="Add an item"
        description="Anything you rent out or use at events — chairs, lamps, drapes, lights, props."
      />
      <Card>
        <ItemForm categories={categories.map((c) => c.name)} />
      </Card>
    </div>
  );
}
