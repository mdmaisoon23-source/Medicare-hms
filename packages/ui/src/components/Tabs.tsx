import * as React from "react";

interface TabsProps {
  value: string;
  onValueChange: (value: string) => void;
  children: React.ReactNode;
}

interface TabsListProps {
  children: React.ReactNode;
  className?: string;
}

interface TabsTriggerProps {
  value: string;
  children: React.ReactNode;
  className?: string;
  onValueChange?: (value: string) => void;
}

interface TabsContentProps {
  value: string;
  children: React.ReactNode;
  className?: string;
}

const TabsContext = React.createContext<{ value: string; setValue: (v: string) => void } | null>(null);

const TabsList = React.forwardRef<HTMLDivElement, TabsListProps>(({ className, children }, ref) => (
  <div
    ref={ref}
    className={[
      "inline-flex h-9 items-center justify-center rounded-md bg-gray-50 p-1 text-gray-500",
      className,
    ].filter(Boolean).join(" ")}
  >
    {children}
  </div>
));
TabsList.displayName = "TabsList";

const TabsTrigger = React.forwardRef<HTMLButtonElement, TabsTriggerProps>(({ className, value, children, onValueChange, ...props }, ref) => {
  const ctx = React.useContext(TabsContext);
  const activeValue = ctx?.value;
  const setActiveValue = ctx?.setValue;
  const isActive = activeValue === value;

  return (
    <button
      ref={ref}
      onClick={() => {
        setActiveValue?.(value);
        onValueChange?.(value);
      }}
      className={[
        "flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium transition-colors",
        isActive
          ? "bg-indigo-600 text-white shadow-sm"
          : "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
        className,
      ].filter(Boolean).join(" ")}
      {...props}
    >
      {children}
    </button>
  );
});
TabsTrigger.displayName = "TabsTrigger";

const TabsContent = React.forwardRef<HTMLDivElement, TabsContentProps>(({ className, value, children }, ref) => {
  const ctx = React.useContext(TabsContext);
  const activeValue = ctx?.value;
  const isActive = activeValue === value;

  if (!isActive) return null;

  return (
    <div
      ref={ref}
      className={[
        "rounded-lg border border-gray-200 bg-white p-4 text-gray-900 shadow-sm",
        className,
      ].filter(Boolean).join(" ")}
    >
      {children}
    </div>
  );
});
TabsContent.displayName = "TabsContent";

export function Tabs({ value, onValueChange, children }: TabsProps) {
  return (
    <TabsContext.Provider value={{ value, setValue: onValueChange }}>
      {children}
    </TabsContext.Provider>
  );
}

export { TabsList, TabsTrigger, TabsContent };
