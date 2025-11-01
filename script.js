// Base de datos de productos (almacenada en localStorage)
const PRODUCTS_KEY = 'catalog_products';

// Inicializar productos de ejemplo si no existen
function initProducts() {
  if (!localStorage.getItem(PRODUCTS_KEY)) {
    const defaultProducts = [
      {
        id: 1,
        nombre: 'Camiseta',
        codigo: 'CAM001',
        precio: 29.99,
        imagen: 'images/camiseta.jpg'
      },
      {
        id: 2,
        nombre: 'Gorra',
        codigo: 'GOR001',
        precio: 19.99,
        imagen: 'images/gorra.jpg'
      },
      {
        id: 3,
        nombre: 'Zapatos',
        codigo: 'ZAP001',
        precio: 79.99,
        imagen: 'images/zapatos.jpg'
      }
    ];
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(defaultProducts));
  }
}

// Obtener todos los productos
function getProducts() {
  const products = localStorage.getItem(PRODUCTS_KEY);
  return products ? JSON.parse(products) : [];
}

// Guardar productos
function saveProducts(products) {
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

// Buscar productos
function searchProducts(query, startsWith = false) {
  const products = getProducts();
  if (!query || query.trim() === '') return [];
  
  const lowerQuery = query.toLowerCase().trim();
  
  if (startsWith) {
    // Búsqueda por "comienza con"
    return products.filter(product => 
      product.nombre.toLowerCase().startsWith(lowerQuery) ||
      product.codigo.toLowerCase().startsWith(lowerQuery)
    );
  } else {
    // Búsqueda normal (contiene)
    return products.filter(product => 
      product.nombre.toLowerCase().includes(lowerQuery) ||
      product.codigo.toLowerCase().includes(lowerQuery)
    );
  }
}

// Mostrar resultado individual en el modal
function showResult(product) {
  const modal = document.getElementById('modalResult');
  const content = document.getElementById('resultContent');
  
  const imageSrc = product.imagen || 'images/no-image.png';
  const imagePath = imageSrc.startsWith('http') ? imageSrc : imageSrc;
  
  content.innerHTML = `
    <h3>${product.nombre}</h3>
    <p><strong>Código:</strong> ${product.codigo || 'N/A'}</p>
    <p><strong>Precio:</strong> $${product.precio.toFixed(2)}</p>
    <img src="${imagePath}" alt="${product.nombre}" onerror="this.src='images/no-image.png'" />
  `;
  
  modal.classList.remove('hidden');
}

// Mostrar múltiples resultados en el modal
function showMultipleResults(products) {
  const modal = document.getElementById('modalResult');
  const content = document.getElementById('resultContent');
  
  const resultsHTML = products.map(product => {
    const imageSrc = product.imagen || 'images/no-image.png';
    const imagePath = imageSrc.startsWith('http') ? imageSrc : imageSrc;
    
    return `
      <div class="product-result">
        <div class="product-result-content">
          <div class="product-result-image">
            <img src="${imagePath}" alt="${product.nombre}" onerror="this.src='images/no-image.png'" />
          </div>
          <div class="product-result-info">
            <h3>${product.nombre}</h3>
            <p><strong>Código:</strong> ${product.codigo || 'N/A'}</p>
            <p><strong>Precio:</strong> $${product.precio.toFixed(2)}</p>
          </div>
        </div>
      </div>
    `;
  }).join('');
  
  content.innerHTML = `
    <h2>Se encontraron ${products.length} producto(s)</h2>
    <div class="results-list">
      ${resultsHTML}
    </div>
  `;
  
  modal.classList.remove('hidden');
}

// Mostrar todos los productos en el modal de gestión
function showManageList(filterQuery = '') {
  const products = getProducts();
  const listDiv = document.getElementById('manageList');
  
  // Filtrar productos si hay un query
  let filteredProducts = products;
  if (filterQuery && filterQuery.trim() !== '') {
    filteredProducts = searchProducts(filterQuery, false);
  }
  
  if (filteredProducts.length === 0) {
    if (filterQuery && filterQuery.trim() !== '') {
      listDiv.innerHTML = '<div class="empty-state"><p>No se encontraron productos con ese criterio</p></div>';
    } else {
      listDiv.innerHTML = '<div class="empty-state"><p>No hay productos registrados</p></div>';
    }
    return;
  }
  
  listDiv.innerHTML = filteredProducts.map(product => {
    const imageSrc = product.imagen || 'images/no-image.png';
    const imagePath = imageSrc.startsWith('http') ? imageSrc : imageSrc;
    
    return `
      <div class="product-row">
        <div class="meta">
          <img src="${imagePath}" alt="${product.nombre}" onerror="this.src='images/no-image.png'" />
          <div class="info">
            <strong>${product.nombre}</strong>
            <span class="small-muted">Código: ${product.codigo || 'N/A'}</span>
          </div>
        </div>
        <span class="price">$${product.precio.toFixed(2)}</span>
        <div class="product-actions">
          <button class="btn-edit" onclick="editProductPrice(${product.id})" title="Editar precio">✏️</button>
          <button class="btn-delete" onclick="deleteProduct(${product.id})">Eliminar</button>
        </div>
      </div>
    `;
  }).join('');
}

// Eliminar producto
function deleteProduct(id) {
  if (confirm('¿Estás seguro de que deseas eliminar este producto?')) {
    const products = getProducts();
    const filtered = products.filter(p => p.id !== id);
    saveProducts(filtered);
    const manageSearchInput = document.getElementById('manageSearch');
    const query = manageSearchInput ? manageSearchInput.value.trim() : '';
    showManageList(query);
  }
}

// Editar precio de producto
function editProductPrice(id) {
  const products = getProducts();
  const product = products.find(p => p.id === id);
  
  if (!product) return;
  
  const newPrice = prompt(`Editar precio de "${product.nombre}"\nPrecio actual: $${product.precio.toFixed(2)}`, product.precio);
  
  if (newPrice !== null && newPrice !== '') {
    const parsedPrice = parseFloat(newPrice);
    if (!isNaN(parsedPrice) && parsedPrice >= 0) {
      product.precio = parsedPrice;
      saveProducts(products);
      const manageSearchInput = document.getElementById('manageSearch');
      const query = manageSearchInput ? manageSearchInput.value.trim() : '';
      showManageList(query);
      alert('Precio actualizado exitosamente');
    } else {
      alert('Por favor ingresa un precio válido');
    }
  }
}

// Agregar producto
function addProduct(productData) {
  const products = getProducts();
  const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
  
  const newProduct = {
    id: newId,
    nombre: productData.nombre,
    codigo: productData.codigo || '',
    precio: parseFloat(productData.precio),
    imagen: productData.imagen || 'images/no-image.png'
  };
  
  products.push(newProduct);
  saveProducts(products);
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
  // Inicializar productos
  initProducts();
  
  // Referencias a elementos
  const searchInput = document.getElementById('q');
  const btnSearch = document.getElementById('btnSearch');
  const btnAdd = document.getElementById('btnAdd');
  const btnManage = document.getElementById('btnManage');
  const formAdd = document.getElementById('formAdd');
  const modalResult = document.getElementById('modalResult');
  const modalAdd = document.getElementById('modalAdd');
  const modalManage = document.getElementById('modalManage');
  const manageSearchInput = document.getElementById('manageSearch');
  
  // Habilitar/deshabilitar botón de búsqueda
  searchInput.addEventListener('input', (e) => {
    btnSearch.disabled = e.target.value.trim() === '';
  });
  
  // Buscar producto
  btnSearch.addEventListener('click', () => {
    const query = searchInput.value.trim();
    if (query === '') return;
    
    const results = searchProducts(query, false);
    
    if (results.length === 0) {
      const content = document.getElementById('resultContent');
      content.innerHTML = '<div class="empty-state"><p>No se encontraron productos</p></div>';
      modalResult.classList.remove('hidden');
    } else if (results.length === 1) {
      showResult(results[0]);
    } else {
      // Múltiples resultados - mostrar todos
      showMultipleResults(results);
    }
  });
  
  // Buscar al presionar Enter
  searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !btnSearch.disabled) {
      btnSearch.click();
    }
  });
  
  // Abrir modal de agregar
  btnAdd.addEventListener('click', () => {
    modalAdd.classList.remove('hidden');
    formAdd.reset();
  });
  
  // Cerrar modal de agregar
  document.getElementById('closeAdd').addEventListener('click', () => {
    modalAdd.classList.add('hidden');
  });
  
  document.getElementById('cancelAdd').addEventListener('click', () => {
    modalAdd.classList.add('hidden');
  });
  
  // Guardar nuevo producto
  formAdd.addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = new FormData(formAdd);
    const productData = {
      nombre: formData.get('nombre'),
      codigo: formData.get('codigo'),
      precio: formData.get('precio'),
      imagen: formData.get('imagen') || 'images/no-image.png'
    };
    
    addProduct(productData);
    modalAdd.classList.add('hidden');
    formAdd.reset();
    alert('Producto agregado exitosamente');
  });
  
  // Abrir modal de gestión
  btnManage.addEventListener('click', () => {
    modalManage.classList.remove('hidden');
    if (manageSearchInput) {
      manageSearchInput.value = '';
    }
    showManageList();
  });
  
  // Búsqueda en modal de gestión
  if (manageSearchInput) {
    manageSearchInput.addEventListener('input', (e) => {
      const query = e.target.value.trim();
      showManageList(query);
    });
  }
  
  // Cerrar modal de gestión
  document.getElementById('closeManage').addEventListener('click', () => {
    modalManage.classList.add('hidden');
  });
  
  document.getElementById('closeManageBtn').addEventListener('click', () => {
    modalManage.classList.add('hidden');
  });
  
  // Cerrar modal de resultado
  document.getElementById('closeResult').addEventListener('click', () => {
    modalResult.classList.add('hidden');
  });
  
  document.getElementById('searchAnother').addEventListener('click', () => {
    modalResult.classList.add('hidden');
    searchInput.focus();
  });
  
  // Cerrar modales al hacer clic fuera
  [modalResult, modalAdd, modalManage].forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.add('hidden');
      }
    });
  });
});