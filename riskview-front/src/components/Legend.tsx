/*
    Legend and LegendItem Components

    The `Legend` component displays a collection of color-coded legend items with optional labels.
    Each `LegendItem` is represented by a colored dot and a label. This is typically used for visualizations
    such as charts or graphs where different colors represent different categories or values.
*/

// Interface for individual legend items
interface LegendItemProps {
  color: string;
  label: string;
}

// Component for rendering individual legend items with a colored dot and label
const LegendItem = ({ color, label }: LegendItemProps) => (
  <div className="flex items-center gap-2 px-4">
    <div style={{ backgroundColor: color }} className="w-4 h-4 rounded-full" />
    <span className="text-primaryText">{label}</span>
  </div>
);

// Interface for the main Legend component
interface LegendProps {
  items: Array<{
    color: string;
    label: string;
  }>;
  title?: string;
}

// Main Legend component that displays a title and a list of legend items
export const Legend = ({ items, title = "Legend" }: LegendProps) => {
  return (
    <div className="flex flex-row gap-2 space-x-4 pb-3 pl-1">
      {/* Optional legend title */}
      {title && (
        <div className="text-primaryText text-lg font-bold">{title}</div>
      )}
      {/* Container for legend items */}
      <div className="flex flex-row items-center">
        {items.map((item, index) => (
          <LegendItem key={index} {...item} />
        ))}
      </div>
    </div>
  );
};
