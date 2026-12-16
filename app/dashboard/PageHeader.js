"use client";

import { createContext, useContext, useEffect } from "react";

// Lets each dashboard page put its title, subtitle and actions in the
// layout's top bar (as in the design) instead of rendering its own header.
export const PageHeaderContext = createContext({ setHeader: () => {} });

export default function PageHeader({ title, subtitle, actions }) {
    const { setHeader } = useContext(PageHeaderContext);

    useEffect(() => {
        setHeader({ title, subtitle, actions });
    }, [setHeader, title, subtitle, actions]);

    useEffect(() => () => setHeader(null), [setHeader]);

    return null;
}
