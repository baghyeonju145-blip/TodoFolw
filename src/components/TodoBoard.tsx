
'use client';

import { useState, useEffect, type FormEvent } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setFilter } from '../store/filterSlice';
import type { RootState } from '../store/store';
import { sampleTodos, type Filter, type Todo } from '../types/todo';

const tabs: { value: Filter; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'active', label: '진행 중' },
  { value: 'completed', label: '완료' },
];

const STORAGE_KEY = 'todoflow-todos';

export default function TodoBoard() {
  const [todos, setTodos] = useState<Todo[]>(sampleTodos);
  const [text, setText] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);

  const dispatch = useDispatch();
  const filter = useSelector((state: RootState) => state.filter.value);

  // 추가 과제: 저장된 할 일 불러오기
  useEffect(() => {
    try {
      const savedTodos = localStorage.getItem(STORAGE_KEY);

      if (savedTodos !== null) {
        const parsed = JSON.parse(savedTodos);

        if (
          Array.isArray(parsed) &&
          parsed.every(todo =>
            todo &&
            typeof todo.id === 'string' &&
            typeof todo.text === 'string' &&
            typeof todo.isDone === 'boolean'
          )
        ) {
          setTodos(parsed);
        }
      }
    } catch (error) {
      console.error('할 일 불러오기 실패:', error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // 추가 과제: 할 일이 변경될 때 자동 저장
  useEffect(() => {
    if (!isLoaded) return;

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(todos)
      );
    } catch (error) {
      console.error('할 일 저장 실패:', error);
    }
  }, [todos, isLoaded]);

  // TODO 1: 할 일 추가
  function addTodo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const title = text.trim();
    if (!title) return;

    const newTodo: Todo = {
      id: crypto.randomUUID(),
      text: title,
      isDone: false,
    };

    setTodos(currentTodos => [...currentTodos, newTodo]);
    setText('');
  }

  // TODO 2: 완료 상태 전환
  function toggleTodo(id: string) {
    setTodos(currentTodos =>
      currentTodos.map(todo =>
        todo.id === id
          ? { ...todo, isDone: !todo.isDone }
          : todo
      )
    );
  }

  // 추가 과제: 할 일 삭제
  function deleteTodo(id: string) {
    setTodos(currentTodos =>
      currentTodos.filter(todo => todo.id !== id)
    );
  }

  // TODO 3-2: 목록 필터링
  const visibleTodos = todos.filter(todo => {
    if (filter === 'active') {
      return !todo.isDone;
    }

    if (filter === 'completed') {
      return todo.isDone;
    }

    return true;
  });

  return (
    <main>
      <header>
        <p>창업가 7기 · 프론트엔드 최종과제</p>
        <h1>TodoFlow</h1>
      </header>

      <form onSubmit={addTodo}>
        <label htmlFor="todo-text">새 할 일</label>

        <div className="row">
          <input
            id="todo-text"
            value={text}
            onChange={event => setText(event.target.value)}
            placeholder="예: 메뉴 사진 추가"
            disabled={!isLoaded}
          />

          <button type="submit" disabled={!isLoaded}>
            추가
          </button>
        </div>
      </form>

      <div
        className="row filters"
        role="group"
        aria-label="할 일 필터"
      >
        {tabs.map(tab => (
          <button
            type="button"
            key={tab.value}
            aria-pressed={filter === tab.value}
            onClick={() => dispatch(setFilter(tab.value))}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {!isLoaded ? (
        <p>할 일을 불러오는 중이에요.</p>
      ) : visibleTodos.length === 0 ? (
        <p>표시할 할 일이 없어요.</p>
      ) : (
        <ul>
          {visibleTodos.map(todo => (
            <li key={todo.id}>
              <label>
                <input
                  type="checkbox"
                  checked={todo.isDone}
                  onChange={() => toggleTodo(todo.id)}
                />
                {todo.text}
              </label>

              <div className="row">
                <span>
                  {todo.isDone ? '완료' : '진행 중'}
                </span>

                <button
                  type="button"
                  onClick={() => deleteTodo(todo.id)}
                  aria-label={`${todo.text} 삭제`}
                >
                  삭제
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
