import React from "react";
import Typography from "@mui/material/Typography";

const DataManagement = () => {
  return (
    <div className="flex">
      <main className="w-full space-y-4">
        <Typography variant="h1" className="text-nowrap">
          Data Management
        </Typography>
        <Typography variant="h2" className="text-nowrap">
          Choose the data entry you would like to update.
        </Typography>
      </main>
    </div>
  );
};

export default DataManagement;
