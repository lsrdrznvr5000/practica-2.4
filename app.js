class Producto {
  constructor(nombre, cantidad, precio, imagen) {
    this.nombre = nombre;
    this.cantidad = cantidad;
    this.precio = precio;
    this.imagen = imagen;
  }

  get subtotal() {
    return this.cantidad * this.precio;
  }

  set cambiarCantidad(nuevaCantidad) {
    this.cantidad = nuevaCantidad;
  }

  set cambiarPrecio(nuevoPrecio) {
    this.precio = nuevoPrecio;
  }

  set cambiarImagen(nuevaImagen) {
    this.imagen = nuevaImagen;
  }
}

let productos = JSON.parse(localStorage.getItem("productos")) || [];
let carrito = [];

function guardar() {
  localStorage.setItem("productos", JSON.stringify(productos));
}

function agregarProducto() {
  const nombre = document.getElementById("nombre").value.trim();
  const cantidad = parseInt(document.getElementById("cantidad").value, 10);
  const precio = parseFloat(document.getElementById("precio").value);
  const imagen = document.getElementById("imagen").value.trim();

  if (!nombre || Number.isNaN(cantidad) || cantidad <= 0 || Number.isNaN(precio) || precio <= 0) {
    alert("Por favor completa los datos del producto correctamente.");
    return;
  }

  const p = new Producto(nombre, cantidad, precio, imagen);

  productos.push(p);
  guardar();
  mostrarInventario();
  mostrarCarrito();
  limpiarFormulario();
}

function limpiarFormulario() {
  document.getElementById("nombre").value = "";
  document.getElementById("cantidad").value = "";
  document.getElementById("precio").value = "";
  document.getElementById("imagen").value = "";
}

function mostrarInventario() {
  const tabla = document.getElementById("tabla-inventario");
  tabla.innerHTML = "";

  productos.forEach((producto, index) => {
    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td>${producto.nombre}</td>
      <td>${producto.cantidad}</td>
      <td>$${producto.precio.toFixed(2)}</td>
      <td>${producto.imagen ? `<img src="${producto.imagen}" width="50" alt="${producto.nombre}">` : "Sin imagen"}</td>
      <td>
        <input id="cantidadVenta-${index}" type="number" min="1" max="${producto.cantidad}" placeholder="Cantidad" style="width: 70px;">
        <button onclick="agregarAlCarrito(${index})">Agregar</button>
        <button onclick="eliminarProducto(${index})" style="margin-left: 6px;">Eliminar</button>
      </td>
    `;
    tabla.appendChild(fila);
  });
}

function agregarAlCarrito(index) {
  const producto = productos[index];
  const cantidadVenta = parseInt(document.getElementById(`cantidadVenta-${index}`).value, 10);

  if (Number.isNaN(cantidadVenta) || cantidadVenta <= 0) {
    alert("Ingresa una cantidad válida para vender.");
    return;
  }

  if (cantidadVenta > producto.cantidad) {
    alert("No se pueden vender más productos de los disponibles.");
    return;
  }

  const elementoCarrito = carrito.find((item) => item.nombre === producto.nombre);

  if (elementoCarrito) {
    if (elementoCarrito.cantidad + cantidadVenta > producto.cantidad) {
      alert("No puedes agregar más de la cantidad disponible al carrito.");
      return;
    }

    elementoCarrito.cantidad += cantidadVenta;
  } else {
    carrito.push({
      nombre: producto.nombre,
      cantidad: cantidadVenta,
      precio: producto.precio,
    });
  }

  mostrarCarrito();
}

function mostrarCarrito() {
  const tablaCarrito = document.getElementById("tabla-carrito");
  tablaCarrito.innerHTML = "";

  let total = 0;

  carrito.forEach((item) => {
    const subtotal = item.cantidad * item.precio;
    total += subtotal;

    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td>${item.nombre}</td>
      <td>${item.cantidad}</td>
      <td>$${item.precio.toFixed(2)}</td>
      <td>$${subtotal.toFixed(2)}</td>
    `;
    tablaCarrito.appendChild(fila);
  });

  document.getElementById("total").textContent = total.toFixed(2);
}

function eliminarProducto(index) {
  if (!confirm("¿Seguro que deseas eliminar este producto del inventario?")) {
    return;
  }

  productos.splice(index, 1);
  guardar();
  mostrarInventario();
  mostrarCarrito();
}

function vender() {
  if (carrito.length === 0) {
    alert("El carrito está vacío. Agrega productos para vender.");
    return;
  }

  for (const item of carrito) {
    const producto = productos.find((p) => p.nombre === item.nombre);

    if (!producto || item.cantidad > producto.cantidad) {
      alert(`No hay suficiente stock para ${item.nombre}.`);
      return;
    }
  }

  for (const item of carrito) {
    const producto = productos.find((p) => p.nombre === item.nombre);
    producto.cantidad -= item.cantidad;
  }

  guardar();
  crearTicket();
  carrito = [];
  mostrarInventario();
  mostrarCarrito();
}

function crearTicket() {
  const ticketSeccion = document.getElementById("ticket");
  const contenido = document.getElementById("ticket-contenido");

  const fecha = new Date();
  const total = carrito.reduce((acc, item) => acc + item.cantidad * item.precio, 0);

  contenido.innerHTML = `
    <p>Fecha: ${fecha.toLocaleString()}</p>
    <table border="1" cellspacing="0" cellpadding="6" style="border-collapse: collapse; width: 100%;">
      <thead>
        <tr>
          <th>Producto</th>
          <th>Cantidad</th>
          <th>Precio</th>
          <th>Subtotal</th>
        </tr>
      </thead>
      <tbody>
        ${carrito
          .map(
            (item) => `
              <tr>
                <td>${item.nombre}</td>
                <td>${item.cantidad}</td>
                <td>$${item.precio.toFixed(2)}</td>
                <td>$${(item.cantidad * item.precio).toFixed(2)}</td>
              </tr>`
          )
          .join("")}
      </tbody>
    </table>
    <p><strong>Total: $${total.toFixed(2)}</strong></p>
  `;

  ticketSeccion.hidden = false;
}

function imprimirTicket() {
  window.print();
}

mostrarInventario();
mostrarCarrito();