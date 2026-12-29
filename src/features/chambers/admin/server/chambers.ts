import { Prisma } from "@prisma/client";
import { conflict, validationError, notFound } from "../../../../server/http/errors.ts";
import { jsonResponse } from "../../../../server/http/response.ts";
import { parseLimit, parseOptionalString, parseRequiredString } from "../../../../server/http/validation.ts";
import { prisma } from "../../../../server/db/client.ts";
import type { ServiceEnv } from "../../../../server/http/handler.ts";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function listChambers({ request }: ServiceEnv<Record<string, never>>): Promise<Response> {
  const url = new URL(request.url);
  const limit = parseLimit(url.searchParams.get("limit"), 50, 100);
  const activeParam = url.searchParams.get("active");
  const cursor = url.searchParams.get("cursor");

  const where: Prisma.ChamberWhereInput = {};
  if (activeParam === "true") {
    where.isActive = true;
  } else if (activeParam === "false") {
    where.isActive = false;
  } else if (activeParam !== null) {
    throw validationError('Query param "active" must be "true" or "false"');
  }

  let cursorObj: { code: string; id: string } | null = null;
  if (cursor) {
    try {
      const decoded = JSON.parse(
        Buffer.from(cursor, "base64url").toString("utf8"),
      );
      if (
        decoded &&
        typeof decoded.code === "string" &&
        typeof decoded.id === "string"
      ) {
        cursorObj = decoded;
      } else {
        throw new Error("Invalid cursor shape");
      }
    } catch {
      throw validationError("Invalid cursor token");
    }
  }

  if (cursorObj) {
    where.OR = [
      { code: { gt: cursorObj.code } },
      { code: cursorObj.code, id: { gt: cursorObj.id } },
    ];
  }

  const chambers = await prisma.chamber.findMany({
    where,
    take: limit + 1,
    orderBy: [{ code: "asc" }, { id: "asc" }],
    include: {
      _count: {
        select: {
          assignments: {
            where: { activeUntil: null },
          },
        },
      },
      // Nama perangkat yang sedang terpasang, untuk baris kedua menu chamber.
      assignments: {
        where: { activeUntil: null },
        orderBy: { activeFrom: "asc" },
        select: { device: { select: { name: true } } },
      },
    },
  });

  const hasMore = chambers.length > limit;
  const items = hasMore ? chambers.slice(0, limit) : chambers;

  let nextCursor: string | null = null;
  if (hasMore && items.length > 0) {
    const last = items[items.length - 1];
    nextCursor = Buffer.from(
      JSON.stringify({ code: last.code, id: last.id }),
      "utf8",
    ).toString("base64url");
  }

  const data = items.map((c) => ({
    id: c.id,
    code: c.code,
    name: c.name,
    description: c.description,
    isActive: c.isActive,
    activeDeviceCount: c._count.assignments,
    deviceNames: c.assignments.map((a) => a.device.name),
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  }));

  return jsonResponse(data, { nextCursor, limit });
}

export async function createChamber({ request }: ServiceEnv<Record<string, never>>): Promise<Response> {
  const body = await request.json();
  const code = parseRequiredString(body?.code, "code", 2, 32);
  const name = parseRequiredString(body?.name, "name", 2, 100);
  const description = parseOptionalString(
    body?.description,
    "description",
    500,
  );

  // Code format check
  if (!/^[A-Za-z0-9_-]+$/.test(code)) {
    throw validationError(
      "Chamber code may only contain alphanumeric characters, dashes, and underscores",
    );
  }

  const existing = await prisma.chamber.findUnique({
    where: { code },
  });
  if (existing) {
    throw conflict(`Chamber with code "${code}" already exists`);
  }

  const chamber = await prisma.chamber.create({
    data: {
      code,
      name,
      description,
      isActive: body?.isActive !== undefined ? Boolean(body.isActive) : true,
    },
  });

  return jsonResponse(
    {
      id: chamber.id,
      code: chamber.code,
      name: chamber.name,
      description: chamber.description,
      isActive: chamber.isActive,
      createdAt: chamber.createdAt.toISOString(),
      updatedAt: chamber.updatedAt.toISOString(),
    },
    undefined,
    201,
  );
}

export async function getChamber({ context }: ServiceEnv<{ chamberId: string }>): Promise<Response> {
  const { chamberId } = await context.params;

  const chamber = await prisma.chamber.findFirst({
    where: UUID_REGEX.test(chamberId)
      ? { id: chamberId }
      : { code: chamberId },
    include: {
      assignments: {
        where: { activeUntil: null },
        include: {
          device: {
            select: {
              id: true,
              mqttDeviceId: true,
              name: true,
              connectionState: true,
              connectionEvidence: true,
              lastSeenAt: true,
            },
          },
        },
      },
    },
  });

  if (!chamber) {
    throw notFound(`Chamber "${chamberId}" not found`);
  }

  return jsonResponse({
    id: chamber.id,
    code: chamber.code,
    name: chamber.name,
    description: chamber.description,
    isActive: chamber.isActive,
    activeDevices: chamber.assignments.map((a) => ({
      assignmentId: a.id,
      activeFrom: a.activeFrom.toISOString(),
      device: {
        id: a.device.id,
        mqttDeviceId: a.device.mqttDeviceId,
        name: a.device.name,
        connectionState: a.device.connectionState,
        connectionEvidence: a.device.connectionEvidence,
        lastSeenAt: a.device.lastSeenAt
          ? a.device.lastSeenAt.toISOString()
          : null,
      },
    })),
    createdAt: chamber.createdAt.toISOString(),
    updatedAt: chamber.updatedAt.toISOString(),
  });
}

export async function updateChamber({ request, context }: ServiceEnv<{ chamberId: string }>): Promise<Response> {
  const { chamberId } = await context.params;

  const chamber = await prisma.chamber.findFirst({
    where: UUID_REGEX.test(chamberId)
      ? { id: chamberId }
      : { code: chamberId },
  });

  if (!chamber) {
    throw notFound(`Chamber "${chamberId}" not found`);
  }

  const body = await request.json();
  const data: {
    name?: string;
    description?: string | null;
    isActive?: boolean;
  } = {};

  if (body?.name !== undefined) {
    if (typeof body.name !== "string" || body.name.trim().length === 0) {
      throw validationError("Chamber name must be a non-empty string");
    }
    data.name = body.name.trim();
  }

  if (body?.description !== undefined) {
    data.description = parseOptionalString(
      body.description,
      "description",
      500,
    );
  }

  if (body?.isActive !== undefined) {
    data.isActive = Boolean(body.isActive);
  }

  const updated = await prisma.chamber.update({
    where: { id: chamber.id },
    data,
  });

  return jsonResponse({
    id: updated.id,
    code: updated.code,
    name: updated.name,
    description: updated.description,
    isActive: updated.isActive,
    createdAt: updated.createdAt.toISOString(),
    updatedAt: updated.updatedAt.toISOString(),
  });
}

export async function deleteChamber({ context }: ServiceEnv<{ chamberId: string }>): Promise<Response> {
  const { chamberId } = await context.params;

  const chamber = await prisma.chamber.findFirst({
    where: UUID_REGEX.test(chamberId)
      ? { id: chamberId }
      : { code: chamberId },
    include: {
      _count: {
        select: {
          readings: true,
          sessions: true,
          sampleGroups: true,
          assignments: true,
        },
      },
    },
  });

  if (!chamber) {
    throw notFound(`Chamber "${chamberId}" not found`);
  }

  // Periksa apakah ada data pembacaan langsung di chamber atau via riwayat assignment
  let hasHistoricalData =
    chamber._count.readings > 0 ||
    chamber._count.sessions > 0 ||
    chamber._count.sampleGroups > 0;

  if (!hasHistoricalData && chamber._count.assignments > 0) {
    const assignmentIds = (
      await prisma.deviceAssignment.findMany({
        where: { chamberId: chamber.id },
        select: { id: true },
      })
    ).map((a) => a.id);

    const linkedReadingsCount = await prisma.sensorReading.count({
      where: { assignmentId: { in: assignmentIds } },
    });

    if (linkedReadingsCount > 0) {
      hasHistoricalData = true;
    }
  }

  if (!hasHistoricalData) {
    // Hard delete: aman dihapus penuh karena tidak ada riwayat telemetri / sesi
    await prisma.$transaction(async (tx) => {
      await tx.deviceAssignment.deleteMany({
        where: { chamberId: chamber.id },
      });
      await tx.chamber.delete({
        where: { id: chamber.id },
      });
    });

    return jsonResponse({
      id: chamber.id,
      code: chamber.code,
      deleted: true,
      mode: "hard",
      message: `Chamber "${chamber.name}" berhasil dihapus secara permanen.`,
    });
  }

  // Soft delete: nonaktifkan chamber dan tutup assignment yang masih aktif
  await prisma.$transaction(async (tx) => {
    await tx.deviceAssignment.updateMany({
      where: { chamberId: chamber.id, activeUntil: null },
      data: { activeUntil: new Date() },
    });
    await tx.chamber.update({
      where: { id: chamber.id },
      data: { isActive: false },
    });
  });

  return jsonResponse({
    id: chamber.id,
    code: chamber.code,
    deleted: true,
    mode: "soft",
    message: `Chamber "${chamber.name}" dinonaktifkan karena memiliki riwayat data telemetri.`,
  });
}

/**
 * Mengambil kode ruang deteksi aktif pertama (urut `code ASC`, lalu `id ASC`)
 * untuk redirect sisi server di halaman root `/` tanpa kilatan halaman lama.
 */
export async function findFirstActiveChamberCode(): Promise<string | null> {
  const first = await prisma.chamber.findFirst({
    where: { isActive: true },
    orderBy: [{ code: "asc" }, { id: "asc" }],
    select: { code: true },
  });
  return first?.code ?? null;
}
