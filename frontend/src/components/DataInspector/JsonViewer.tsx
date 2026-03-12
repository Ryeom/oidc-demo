import type { ReactElement } from 'react';

interface JsonViewerProps {
  data: unknown;
  label?: string;
}

function colorize(value: unknown): ReactElement {
  if (value === null) return <span className="text-gray-500">null</span>;
  if (typeof value === 'boolean')
    return <span className="text-amber-600">{String(value)}</span>;
  if (typeof value === 'number')
    return <span className="text-green-600">{value}</span>;
  if (typeof value === 'string')
    return <span className="text-emerald-700">"{value}"</span>;
  return <span>{String(value)}</span>;
}

function renderJson(data: unknown, indent: number = 0): ReactElement {
  const pad = '  '.repeat(indent);
  const padInner = '  '.repeat(indent + 1);

  if (data === null || typeof data !== 'object') {
    return colorize(data);
  }

  if (Array.isArray(data)) {
    if (data.length === 0) return <span>[]</span>;
    return (
      <span>
        {'[\n'}
        {data.map((item, i) => (
          <span key={i}>
            {padInner}
            {renderJson(item, indent + 1)}
            {i < data.length - 1 ? ',\n' : '\n'}
          </span>
        ))}
        {pad}]
      </span>
    );
  }

  const entries = Object.entries(data);
  if (entries.length === 0) return <span>{'{}'}</span>;

  return (
    <span>
      {'{\n'}
      {entries.map(([key, val], i) => (
        <span key={key}>
          {padInner}
          <span className="text-blue-600">"{key}"</span>
          {': '}
          {renderJson(val, indent + 1)}
          {i < entries.length - 1 ? ',\n' : '\n'}
        </span>
      ))}
      {pad}
      {'}'}
    </span>
  );
}

export function JsonViewer({ data, label }: JsonViewerProps) {
  return (
    <div>
      {label && (
        <div className="text-xs text-gray-600 uppercase tracking-wider mb-2">
          {label}
        </div>
      )}
      <pre className="text-xs font-mono bg-white rounded-lg p-4 overflow-auto leading-relaxed border border-gray-200 shadow-sm">
        {renderJson(data)}
      </pre>
    </div>
  );
}
