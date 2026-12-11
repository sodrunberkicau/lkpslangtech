"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { BookOpenCheck, CheckCircle2, CreditCard, LayoutDashboard, LockKeyhole } from "lucide-react"

import { Button } from "@/components/ui/button"
import { getValidSession } from "@/features/auth/services/firebase-auth"
import {
  findActiveClassEnrollment,
  getAddClassEligibility,
  getUserEnrollments,
  type AddClassEligibility,
  type ClassEnrollment,
} from "@/features/enrollments/services/enrollments"
import type { Class } from "@/features/classes/services/classes"

type ClassDetailActionsProps = {
  classItem: Class
  registerPath: string
}

export function ClassDetailActions({ classItem, registerPath }: ClassDetailActionsProps) {
  const [isChecking, setIsChecking] = useState(true)
  const [existingEnrollment, setExistingEnrollment] = useState<ClassEnrollment | null>(null)
  const [eligibility, setEligibility] = useState<AddClassEligibility | null>(null)

  useEffect(() => {
    let isMounted = true

    async function checkClassEnrollment() {
      const session = await getValidSession().catch(() => null)

      if (!isMounted) {
        return
      }

      if (!session) {
        setIsChecking(false)
        return
      }

      const enrollments = await getUserEnrollments(session).catch(() => [] as ClassEnrollment[])

      if (!isMounted) {
        return
      }

      setExistingEnrollment(findActiveClassEnrollment(enrollments, classItem))
      setEligibility(getAddClassEligibility(enrollments))
      setIsChecking(false)
    }

    checkClassEnrollment()

    return () => {
      isMounted = false
    }
  }, [classItem])

  if (existingEnrollment) {
    return (
      <div className="grid gap-3 md:w-[220px]">
        <Button type="button" size="lg" disabled className="w-full">
          <CheckCircle2 className="size-4" />
          Sudah Terdaftar
        </Button>
        <Button asChild variant="outline" size="lg" className="w-full">
          <Link href="/home">
            <LayoutDashboard className="size-4" />
            Lihat Dashboard
          </Link>
        </Button>
      </div>
    )
  }

  if (eligibility && !eligibility.allowed) {
    return (
      <div className="grid gap-3 md:w-[240px]">
        <Button type="button" size="lg" disabled className="w-full">
          <LockKeyhole className="size-4" />
          Selesaikan Kursus Aktif
        </Button>
        <p className="text-sm leading-5 text-muted-foreground">
          Selesaikan kursus sebelumnya terlebih dahulu sebelum menambah kelas baru.
        </p>
        <Button asChild variant="outline" size="lg" className="w-full">
          <Link href="/home">
            <LayoutDashboard className="size-4" />
            Lihat Dashboard
          </Link>
        </Button>
      </div>
    )
  }

  const paymentPath = `/classes/${encodeURIComponent(classItem.slug || classItem.id)}/payment`
  const canDirectPay = Boolean(eligibility?.hasCompletedPreviousCourse)

  return (
    <div className="grid gap-3 md:w-[220px]">
      {isChecking ? (
        <Button type="button" size="lg" className="w-full" disabled>
          <BookOpenCheck className="size-4" />
          Mengecek...
        </Button>
      ) : canDirectPay ? (
        <Button asChild size="lg" className="w-full">
          <Link href={paymentPath}>
            <CreditCard className="size-4" />
            Langsung Bayar
          </Link>
        </Button>
      ) : (
        <Button asChild size="lg" className="w-full">
          <Link href={registerPath}>
            <BookOpenCheck className="size-4" />
            Daftar Kelas
          </Link>
        </Button>
      )}
    </div>
  )
}
