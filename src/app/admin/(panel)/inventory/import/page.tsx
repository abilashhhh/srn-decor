import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { ImportForm } from "@/components/admin/forms";
import { adminButton, Card, PageTitle } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Import items" };

const template = [
  "name,category,quantity,unit,location,min_qty,notes",
  "White chiavari chair,Furniture,200,pcs,Godown A,50,",
  "Round banquet table (6 ft),Furniture,40,pcs,Godown A,10,",
  "Brass nilavilakku (5 ft),Traditional,12,pcs,Store room,4,Polish before each event",
  "Uruli (large),Traditional,6,pcs,Store room,2,",
  "Ivory satin drape (20 ft),Drapes & fabric,60,pcs,Rack 2,20,",
  "Gold sequin backdrop panel,Drapes & fabric,8,sets,Rack 3,2,",
  "Warm white fairy lights (10 m),Lighting,120,strings,Lighting cage,30,",
  "LED par light,Lighting,48,pcs,Lighting cage,12,",
  "Moving head light,Lighting,8,pcs,Lighting cage,2,",
  "Floral arch frame,Stage & props,4,pcs,Yard,1,",
  "Stage platform (8x4 ft),Stage & props,30,pcs,Yard,10,",
  "Welcome board easel,Stage & props,10,pcs,Store room,3,",
].join("\n");

export default function ImportPage() {
  const href = `data:text/csv;charset=utf-8,${encodeURIComponent(`﻿${template}\n`)}`;
  return (
    <div className="max-w-5xl">
      <PageTitle
        back={
          <Link href="/admin/inventory" className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
            <ArrowLeft className="size-4" /> Inventory
          </Link>
        }
        title="Import your list"
        description="Bring in your existing item list in one go. Items with a name that already exists are updated; new names are added."
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <Card>
          <ImportForm />
        </Card>
        <div className="space-y-4 text-sm leading-relaxed text-muted">
          <Card title="Columns">
            <p>
              Only <strong className="text-ink">name</strong> is required. Use any of: <em>category</em>, <em>quantity</em>, <em>unit</em>,{" "}
              <em>location</em>, <em>min_qty</em> (low-stock alert level) and <em>notes</em>. Common alternatives such as
              &ldquo;qty&rdquo;, &ldquo;stock&rdquo; or &ldquo;godown&rdquo; are understood too.
            </p>
            <a href={href} download="srn-inventory-template.csv" className={adminButton({ variant: "secondary", size: "sm", className: "mt-4" })}>
              <Download className="size-4" /> Download template
            </a>
          </Card>
          <p>The template includes a dozen example rows — import it as-is to try things out, then archive the examples.</p>
        </div>
      </div>
    </div>
  );
}
