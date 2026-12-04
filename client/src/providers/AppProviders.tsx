"use client";

import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { Provider } from "react-redux";
import { setupListeners } from "@reduxjs/toolkit/query";

import {
  makeStore,
  type AppStore,
} from "@/store/store";

interface Props {
  children: ReactNode;
}

export function AppProviders({
  children,
}: Props) {
  const [store] = useState<AppStore>(
    () => makeStore()
  );

  useEffect(() => {
    const unsubscribe = setupListeners(
      store.dispatch
    );

    return unsubscribe;
  }, [store]);

  return (
    <Provider store={store}>
      {children}
    </Provider>
  );
}
