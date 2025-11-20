import React from 'react';
import Counter from './components/Counter';
import TodoList from './components/TodoList';

function fakeSaveCount(count: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(() => {
      // eslint-disable-next-line no-console
      console.log('Saved count', count);
      resolve();
    }, 500);
  });
}

const App: React.FC = () => {
  return (
    <div className="app">
      <header>
        <h1>Vite + React TDD Demo</h1>
        <p>Small demo app to practice TDD with Vitest and Playwright.</p>
      </header>
      <main>
        <section>
          <Counter saveCount={fakeSaveCount} />
        </section>
        <section>
          <TodoList />
        </section>
      </main>
    </div>
  );
};

export default App;
