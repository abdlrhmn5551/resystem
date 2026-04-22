import { useState } from 'react';

interface Tab {
  label: string;
  value: string;
  content: React.ReactNode;
}

interface TabsProps {
  tabs: Tab[];
  defaultValue?: string;
}

export function Tabs({ tabs, defaultValue }: TabsProps) {
  const [activeTab, setActiveTab] = useState(defaultValue || tabs[0]?.value);

  return (
    <div className="space-y-6">
      <div className="flex p-1.5 bg-neutral-900/50 rounded-2xl w-fit border border-neutral-800">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setActiveTab(tab.value)}
            className={`px-6 py-2.5 rounded-xl font-bold text-sm tracking-tight transition-all relative ${activeTab === tab.value
                ? 'bg-primary text-white shadow-lg shadow-primary/20 scale-105'
                : 'text-neutral-500 hover:text-neutral-300'
              }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="animate-in fade-in slide-in-from-top-2 duration-500">
        {tabs.find((tab) => tab.value === activeTab)?.content}
      </div>
    </div>
  );
}
