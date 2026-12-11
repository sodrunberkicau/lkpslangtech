"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import {
  AlertCircle,
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Clock3,
  CreditCard,
  LockKeyhole,
  RefreshCcw,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { getClasses, type Class } from "@/features/classes/services/classes"
import type { AddClassEligibility } from "@/features/enrollments/services/enrollments"

type AddClassDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  eligibility: AddClassEligibility
  onOpenEnrollmentDetail: (enrollmentId: string) => void
}

const typeLabel: Record<Class["type"], string> = {
  private: "Kelas Private",
  group: "Kelas Grup",
}

function getLocalizedClassName(classItem: Class) {
  return classItem.name.id || classItem.name.en || classItem.name.zh
}

function formatPrice(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value)
}

function getDirectClassActionPath(classItem: Class, hasPreviousCourses: boolean) {
  const slug = encodeURIComponent(classItem.slug || classItem.id)
  return hasPreviousCourses ? `/classes/${slug}/payment` : `/classes/${slug}/register`
}

export function AddClassDialog({
  open,
  onOpenChange,
  eligibility,
  onOpenEnrollmentDetail,
}: AddClassDialogProps) {
  const [classes, setClasses] = useState<Class[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")

  const loadAvailableClasses = async () => {
    setIsLoading(true)
    setErrorMessage("")

    try {
      const fetchedClasses = await getClasses({ status: "active" })
      setClasses(fetchedClasses)
    } catch {
      setErrorMessage("Daftar kelas belum bisa dimuat. Silakan coba lagi.")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (!open || !eligibility.allowed) {
      return
    }

    void loadAvailableClasses()
  }, [open, eligibility.allowed])

  const firstUnfinished = eligibility.unfinishedEnrollments[0]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-black tracking-normal text-foreground">
            {eligibility.allowed ? (
              <>
                <CreditCard className="size-5 text-primary" />
                Tambah Kelas Baru
              </>
            ) : (
              <>
                <LockKeyhole className="size-5 text-amber-600" />
                Kursus Sebelumnya Belum Selesai
              </>
            )}
          </DialogTitle>
          <DialogDescription className="text-sm leading-6">
            {eligibility.allowed
              ? eligibility.hasCompletedPreviousCourse
                ? "Kursus sebelumnya sudah selesai. Pilih kelas baru untuk langsung menuju halaman pembayaran tanpa perlu mengisi formulir ulang."
                : "Pilih kelas bahasa yang ingin kamu ikuti bersama tutor SlangTech."
              : eligibility.message}
          </DialogDescription>
        </DialogHeader>

        {!eligibility.allowed ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-900">
              <AlertCircle className="mt-0.5 size-5 shrink-0 text-amber-600" />
              <div className="space-y-1 text-sm">
                <p className="font-bold">Syarat Tambah Kelas</p>
                <p className="leading-6 text-amber-800">
                  Penambahan kelas hanya tersedia setelah kursus kamu sebelumnya dinyatakan selesai.
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-sm font-bold text-foreground">Kelas yang masih berjalan:</p>
              {eligibility.unfinishedEnrollments.map((enrollment) => {
                const isWaitingPayment = enrollment.status === "waiting_payment_confirmation"
                return (
                  <div
                    key={enrollment.id}
                    className="flex flex-col gap-3 rounded-lg border border-border bg-brand-surface p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-black text-foreground">
                        {enrollment.classSnapshot.displayName}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {isWaitingPayment
                          ? "Menunggu konfirmasi pembayaran admin"
                          : "Kursus belum selesai"}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className="w-fit border-amber-200 bg-amber-50 text-sm font-bold text-amber-800"
                    >
                      {isWaitingPayment ? "Menunggu Pembayaran" : "Belum Selesai"}
                    </Badge>
                  </div>
                )
              })}
            </div>

            <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Tutup
              </Button>
              {firstUnfinished && (
                <Button
                  type="button"
                  onClick={() => {
                    onOpenChange(false)
                    onOpenEnrollmentDetail(firstUnfinished.id)
                  }}
                >
                  Lihat Kelas Saat Ini
                  <ArrowRight className="size-4" />
                </Button>
              )}
            </div>
          </div>
        ) : isLoading ? (
          <div className="grid gap-3 pt-1">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-28 w-full rounded-lg" />
            ))}
          </div>
        ) : errorMessage ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
              <AlertCircle className="mt-0.5 size-5 shrink-0" />
              <p className="text-sm font-medium">{errorMessage}</p>
            </div>
            <Button type="button" variant="outline" onClick={() => void loadAvailableClasses()}>
              <RefreshCcw className="size-4" />
              Coba Lagi
            </Button>
          </div>
        ) : classes.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-brand-surface p-6 text-center">
            <BookOpenCheck className="mx-auto size-8 text-primary" />
            <p className="mt-3 text-sm font-bold text-foreground">Belum ada kelas aktif tersedia</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Silakan cek kembali nanti atau hubungi admin SlangTech.
            </p>
          </div>
        ) : (
          <div className="space-y-3 pt-1">
            {eligibility.hasCompletedPreviousCourse && (
              <div className="flex items-start gap-2.5 rounded-lg border border-primary/20 bg-brand-mint/50 px-3.5 py-3 text-sm text-primary">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                <span className="font-medium text-foreground">
                  Kursus sebelumnya telah selesai. Pilih kelas di bawah untuk{" "}
                  <strong className="text-primary">langsung bayar</strong> tanpa mengisi formulir lagi.
                </span>
              </div>
            )}

            <div className="grid gap-3">
              {classes.map((classItem) => {
                const name = getLocalizedClassName(classItem)
                const selectedPrice = classItem.discountPrice ?? classItem.price
                const hasDiscount =
                  typeof classItem.discountPrice === "number" &&
                  classItem.discountPrice < classItem.price
                const targetPath = getDirectClassActionPath(
                  classItem,
                  eligibility.hasPreviousCourses,
                )

                return (
                  <div
                    key={classItem.id}
                    className="flex flex-col gap-4 rounded-lg border border-border bg-white p-4 shadow-xs transition hover:border-primary/30 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge className="bg-brand-mint text-sm font-bold text-primary hover:bg-brand-mint">
                          {typeLabel[classItem.type]}
                        </Badge>
                        {classItem.level && (
                          <span className="text-sm font-medium text-muted-foreground">
                            Level: {classItem.level}
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-black text-foreground">{name}</h3>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock3 className="size-4 text-primary" />
                          {classItem.totalSessions} sesi • {classItem.sessionDurationMinutes} menit/sesi
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 sm:items-end shrink-0">
                      <div className="sm:text-right">
                        {hasDiscount && (
                          <p className="text-sm text-muted-foreground line-through">
                            {formatPrice(classItem.price)}
                          </p>
                        )}
                        <p className="text-lg font-black text-primary">{formatPrice(selectedPrice)}</p>
                      </div>

                      <Button asChild className="h-10 w-full sm:w-auto font-bold">
                        <Link href={targetPath} onClick={() => onOpenChange(false)}>
                          {eligibility.hasCompletedPreviousCourse ? "Langsung Bayar" : "Daftar Kelas"}
                          <ArrowRight className="size-4" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
