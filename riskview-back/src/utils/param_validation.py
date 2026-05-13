from typing import Dict, Any

import pyarrow as pa
import pyarrow.parquet as pq
from fastapi import UploadFile, HTTPException
import pandas as pd
from io import BytesIO


async def validate_parquet_file(file: UploadFile) -> pa.Table:
    if file.content_type != "application/octet-stream":
        raise HTTPException(
            status_code=400,
            detail="Invalid content type, expected application/octet-stream",
        )
    contents = await file.read()
    try:
        buffer = pa.BufferReader(contents)
        table = pq.read_table(buffer)
    except pa.ArrowInvalid:
        raise HTTPException(
            status_code=400, detail="Only apache parquet files supported"
        )
    return table


async def validate_validation_report_file(file: UploadFile):
    # Check if the uploaded file is an Excel file
    if file.content_type not in [
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "application/vnd.ms-excel",
    ]:
        raise HTTPException(
            status_code=400, detail="Invalid file type. Please upload an Excel file."
        )
    try:
        contents = await file.read()
    except Exception:
        # Handle any errors that occur during file reading
        raise HTTPException(status_code=400, detail="Error reading the file.")
    try:
        # Load the entire Excel workbook
        excel_file = pd.ExcelFile(BytesIO(contents))
    except Exception:
        raise HTTPException(status_code=400, detail="Error reading the Excel file.")
    return excel_file


async def validate_excel_file(file: UploadFile) -> Dict[Any, pd.DataFrame]:
    if (
        file.content_type
        != "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid content type, expected application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        )
    try:
        excel_data = pd.read_excel(file.file, sheet_name=None)
    except ValueError as e:
        if "Worksheet" in str(e):
            raise HTTPException(
                status_code=400,
                detail="One of the sheets does not exist in the file",
            )
        else:
            raise HTTPException(status_code=400, detail="Only Excel files supported")
    return excel_data
