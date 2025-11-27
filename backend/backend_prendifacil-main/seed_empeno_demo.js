require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // 1) Ensure a demo CLIENTE exists
  let cliente = await prisma.usuario.findUnique({ where: { identificacion: '123456789' } });
  if (!cliente) {
    cliente = await prisma.usuario.create({
      data: {
        identificacion: '123456789',
        nombres: 'Cliente Demo',
        direccion: 'Calle Falsa 123',
        telefono: '3000000000',
        rol: 'CLIENTE',
        password: null,
      },
    });
    console.log('Usuario demo creado:', cliente.id_usuario);
  } else {
    console.log('Usuario demo existente:', cliente.id_usuario);
  }

  // 2) Ensure a demo TipoArticulo exists
  let tipo = await prisma.tipoArticulo.findUnique({ where: { nombre: 'Joya' } });
  if (!tipo) {
    tipo = await prisma.tipoArticulo.create({ data: { nombre: 'Joya' } });
    console.log('TipoArticulo "Joya" creado:', tipo.id_tipo_articulo);
  } else {
    console.log('TipoArticulo "Joya" existente:', tipo.id_tipo_articulo);
  }

  // 3) Create an Empeno with one Articulo
  const empeno = await prisma.empeno.create({
    data: {
      usuario_id: cliente.id_usuario,
      descripcion: 'Empeño de prueba',
      interes_porcentaje: 10,
      meses: 12,
      estado: 'ACTIVO',
      articulos: {
        create: [{
          descripcion: 'Cadena de oro',
          tipo_articulo_id: tipo.id_tipo_articulo,
          valor_avaluo: 800,
          estado: 'EMPENADO',
        }],
      },
    },
    include: { articulos: true },
  });
  console.log('Empeño demo creado:', empeno.id_empeno);

  // 4) Create a Prestamo for that Empeno
  const prestamo = await prisma.prestamo.create({
    data: {
      empeno_id: empeno.id_empeno,
      valor: 500,
      estado: 'ACTIVO',
      fecha_prestamo: new Date(),
    },
  });
  console.log('Préstamo demo creado:', prestamo.id_prestamo);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });