<template>
  <nav class="sidebar">
    <div class="sidebar-header">
      <img src="../assets/uniIMG.jpeg" alt="">
    </div>
    <ul class="nav-menu">
      <li class="nav-item">
        <router-link to="/listadoReservas" class="nav-link" active-class="active">
          <i class="pi pi-calendar"></i>
          <span>Reservas</span>
        </router-link>
      </li>
      <li class="nav-item">
        <router-link to="/listadoSalones" class="nav-link" active-class="active">
          <i class="pi pi-building"></i>
          <span>Salones</span>
        </router-link>
      </li>
      <li class="nav-item">
        <router-link to="/listadoEquipos" class="nav-link" active-class="active">
          <i class="pi pi-desktop"></i>
          <span>Equipos</span>
        </router-link>
      </li>
      <li class="nav-item">
        <router-link to="/listaUsuarios" class="nav-link" active-class="active">
          <i class="pi pi-users"></i>
          <span>Usuarios</span>
        </router-link>
      </li>
    </ul>
  </nav>
</template>

<script setup>
// Lógica del componente (vacía actualmente)
</script>

<style scoped>
/* Estilos existentes se mantienen igual */
.sidebar {
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  width: 250px;
  background: #ffffff;
  border-radius: 20px;
  padding: 20px;
  box-shadow: 
    20px 20px 60px #d9d9d9,
    -20px -20px 60px #ffffff,
    inset 5px 5px 10px rgba(191, 19, 45, 0.1);
  transition: all 0.3s ease;
  z-index: 1000;
}

.sidebar-header {
  padding: 20px 0;
  text-align: center;
  margin-bottom: 30px;
}

.sidebar-header h3 {
  color: #0d497b;
  font-size: 24px;
  font-weight: 700;
  margin: 0;
  text-shadow: 2px 2px 4px rgba(191, 19, 45, 0.1);
}

.nav-menu {
  list-style: none;
  padding: 0;
  margin: 0;
}

.nav-item {
  margin-bottom: 10px;
}

.nav-link {
  display: flex;
  align-items: center;
  padding: 15px 20px;
  color: #333;
  text-decoration: none;
  border-radius: 12px;
  transition: all 0.3s ease;
  background: #ffffff;
  box-shadow: 
    5px 5px 10px #e6e6e6,
    -5px -5px 10px #ffffff;
}

.nav-link:hover {
  color: #0d497b;
  transform: translateY(-2px);
  box-shadow: 
    8px 8px 16px #d9d9d9,
    -8px -8px 16px #ffffff;
}

.nav-link.active {
  background: linear-gradient(145deg, #0d497b, #479dff);
  color: white;
  box-shadow: 
    inset 5px 5px 10px rgba(0, 0, 0, 0.2),
    inset -5px -5px 10px rgba(255, 255, 255, 0.1);
}

.nav-link i {
  font-size: 1.2rem;
  margin-right: 12px;
  width: 24px;
  text-align: center;
}

.nav-link span {
  font-size: 1rem;
  font-weight: 500;
}

@media (max-width: 768px) {
  .sidebar {
    width: 80px;
    padding: 15px 10px;
  }

  .sidebar-header {
    padding: 10px 0;
  }

  .sidebar-header h3 {
    font-size: 0;
  }

  .sidebar-header h3::first-letter {
    font-size: 24px;
  }

  .nav-link {
    padding: 12px;
    justify-content: center;
  }

  .nav-link span {
    display: none;
  }

  .nav-link i {
    margin: 0;
    font-size: 1.4rem;
  }
}

@media (hover: hover) {
  .nav-link:hover {
    transform: translateY(-2px);
  }
}
</style>