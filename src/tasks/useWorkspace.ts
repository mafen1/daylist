import { useEffect, useReducer, useState } from 'react';
import { readWorkspace, writeWorkspace } from '../storage/store';
import type { Mode } from '../storage/store';
import { taskReducer } from './model';

const getStorage = () => window.localStorage;

export function useWorkspace() {
  const [initial] = useState(() => readWorkspace(getStorage));
  const [mode, setMode] = useState<Mode>(initial.data.mode);
  const [state, dispatch] = useReducer(taskReducer, { tasks: initial.data.tasks, removed: null });
  const [writeFailed, setWriteFailed] = useState(false);

  useEffect(() => {
    if (initial.issue === 'unsupported' || initial.issue === 'unavailable') return;
    if (initial.issue === null && initial.data.tasks === state.tasks && initial.data.mode === mode)
      return;
    setWriteFailed(!writeWorkspace(getStorage, state.tasks, mode));
  }, [initial, state.tasks, mode]);

  return { ...state, dispatch, mode, setMode, issue: initial.issue, writeFailed };
}
