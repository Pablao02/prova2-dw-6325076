import { useState } from 'react';
import './style.css';

function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <main className="app">
      <aside className={`sidebar ${isMenuOpen ? 'sidebar-open' : ''}`}>
        <h2>UniFAAT</h2>
        <p className="subtitle">Plataforma Acadêmica</p>

        <nav>
          <a href="#inicio">Início</a>
          <a href="#perfil">Meu perfil</a>
          <a href="#cursos">Cursos</a>
          <a href="#enderecos">Endereços</a>
          <a href="#chat">Chat</a>
        </nav>
      </aside>

      <section className="content">
        <header>
          <button
            className="menu-button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Abrir menu"
          >
            ☰
          </button>
          <span>Ambiente acadêmico</span>
          <span className="status">Sistema online</span>
        </header>

        <section className="welcome">
          <span className="eyebrow">PAINEL PRINCIPAL</span>
          <h1>Bem-vindo à plataforma acadêmica</h1>
          <p>Gerencie seu perfil, seus endereços e suas inscrições em cursos.</p>
        </section>

        <section className="cards">
          <article className="card">
            <span>01</span>
            <h3>Meu perfil</h3>
            <p>Consulte e atualize seus dados pessoais.</p>
          </article>

          <article className="card">
            <span>02</span>
            <h3>Endereços</h3>
            <p>Gerencie seus endereços cadastrados.</p>
          </article>

          <article className="card">
            <span>03</span>
            <h3>Cursos</h3>
            <p>Consulte cursos e gerencie suas inscrições.</p>
          </article>
        </section>

        <footer>UniFAAT · Projeto de Desenvolvimento Web</footer>
      </section>
    </main>
  );
}

export default App;
