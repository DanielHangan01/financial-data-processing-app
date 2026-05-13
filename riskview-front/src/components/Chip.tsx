import { Chip, ChipProps, styled } from "@mui/material";
import { CustomColor } from "@mui/material/styles";

/*  
    Reusable CustomChip Component  

    A styled variant of MUI's Chip component with customizable colors.  
    It allows defining a `customcolor` prop to set the background and text color dynamically.  
*/

type CustomChipProps = Omit<ChipProps, "color" | "sx"> & {
  customcolor: CustomColor;
  label: string;
};

export const StyledChip = styled(Chip)<{ customcolor: CustomColor }>(
  ({ customcolor }) => ({
    backgroundColor: customcolor[100],
    color: customcolor[900],
    borderRadius: "8px",
  })
);

export const CustomChip = ({
  customcolor,
  label,
  ...props
}: CustomChipProps) => {
  return (
    <StyledChip
      customcolor={customcolor}
      label={label}
      sx={{
        fontWeight: "bold",
      }}
      {...props}
    />
  );
};

export { Chip };
