-- CreateTable
CREATE TABLE "usuarios" (
    "id_usuario" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "identificacion" TEXT NOT NULL,
    "nombres" TEXT NOT NULL,
    "direccion" TEXT,
    "telefono" TEXT,
    "rol" TEXT NOT NULL DEFAULT 'CLIENTE',
    "password" TEXT,
    "failed_attempts" INTEGER NOT NULL DEFAULT 0,
    "lock_until" DATETIME
);

-- CreateTable
CREATE TABLE "tipos_articulos" (
    "id_tipo_articulo" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "empenos" (
    "id_empeno" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "usuario_id" INTEGER NOT NULL,
    "fecha_empeno" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "descripcion" TEXT,
    "interes_porcentaje" REAL,
    "meses" INTEGER,
    "estado" TEXT NOT NULL DEFAULT 'ACTIVO',
    CONSTRAINT "empenos_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios" ("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "articulos" (
    "id_articulo" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "empeno_id" INTEGER NOT NULL,
    "tipo_articulo_id" INTEGER,
    "descripcion" TEXT NOT NULL,
    "valor_avaluo" REAL NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'EMPENADO',
    CONSTRAINT "articulos_empeno_id_fkey" FOREIGN KEY ("empeno_id") REFERENCES "empenos" ("id_empeno") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "articulos_tipo_articulo_id_fkey" FOREIGN KEY ("tipo_articulo_id") REFERENCES "tipos_articulos" ("id_tipo_articulo") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "prestamos" (
    "id_prestamo" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "empeno_id" INTEGER NOT NULL,
    "fecha_prestamo" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "valor" REAL NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'ACTIVO',
    CONSTRAINT "prestamos_empeno_id_fkey" FOREIGN KEY ("empeno_id") REFERENCES "empenos" ("id_empeno") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "intereses" (
    "id_interes" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "prestamo_id" INTEGER NOT NULL,
    "mes" INTEGER NOT NULL,
    "valor" REAL NOT NULL,
    "fecha_interes" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "estado" TEXT NOT NULL DEFAULT 'PENDIENTE',
    CONSTRAINT "intereses_prestamo_id_fkey" FOREIGN KEY ("prestamo_id") REFERENCES "prestamos" ("id_prestamo") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_identificacion_key" ON "usuarios"("identificacion");

-- CreateIndex
CREATE UNIQUE INDEX "tipos_articulos_nombre_key" ON "tipos_articulos"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "prestamos_empeno_id_key" ON "prestamos"("empeno_id");

-- CreateIndex
CREATE UNIQUE INDEX "intereses_prestamo_id_mes_key" ON "intereses"("prestamo_id", "mes");
