import { SellerSalesTable } from "@/components/dashboard/seller-sales-table"
import { getSellerSales } from "@/lib/api/seller-sales"
import { requireApprovedSeller } from "@/lib/core/server"

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export default async function SellerSalesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  await requireApprovedSeller()
  const params = await searchParams
  const status = firstValue(params.status)
  const paymentStatus = firstValue(params.paymentStatus)
  const page = firstValue(params.page)
  const sales = await getSellerSales({ status, paymentStatus, page })

  return (
    <main className="mx-auto max-w-7xl">
      <SellerSalesTable
        sales={sales}
        status={status}
        paymentStatus={paymentStatus}
      />
    </main>
  )
}
