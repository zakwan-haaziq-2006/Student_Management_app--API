import pandas as pd
from fastapi import FastAPI,HTTPException
from fastapi.middleware.cors import CORSMiddleware
from schema import Student,StudentUpdate,StudentUpdatePut
from fastapi.responses import JSONResponse


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

df = pd.read_csv('placementdata.csv')
print(df.head())


print(df.columns)



@app.get("/")
def root():
    return {"message": "Fast Api app for fetching data from csv file"}


@app.get("/data")
def get_data():
    return df.to_dict(orient="records")


@app.get("/data/{stud_id}")
def fetch_student_by_id(stud_id: int):
    student_data = df[df['StudentID'] == stud_id]
    if not student_data.empty:
        return student_data.to_dict(orient="records")[0]
    else:
        return HTTPException(status_code=404, detail="Student not found")


@app.post("/data/add")
def update_student_by_id(student: StudentUpdate):
    global df
    stud_id = student.StudentID
    if stud_id in df['StudentID'].values:
        return HTTPException(status_code=400, detail="Student with this ID already exists. Use update endpoint to modify existing student data.")
    else:
        df = pd.concat([df, pd.DataFrame([student.dict()])], ignore_index=True)

        df.to_csv('placementdata.csv', index=False)
        return JSONResponse(content={"message": "Student added successfully"}, status_code=201)



@app.put('/data/update/{stud_id}')
def update_student_by_id(stud_id: int, student: StudentUpdatePut):
    global df
    if stud_id not in df['StudentID'].values:
        return HTTPException(status_code=404, detail="Student not found")
    else:
        update_data = student.dict(exclude_unset=True)
        for key, value in update_data.items():
            df.loc[df['StudentID'] == stud_id, key] = value
        df.to_csv('placementdata.csv', index=False)
        return JSONResponse(content={"message": "Student updated successfully"}, status_code=200)


@app.delete('/data/delete/{stud_id}')
def delete_student_by_id(stud_id: int):
    global df
    if stud_id not in df['StudentID'].values:
        return HTTPException(status_code=404, detail="Student not found")
    else:
        dlt_df = df[df['StudentID'] == stud_id]
        df = df[df['StudentID'] != stud_id]

        df.to_csv('placementdata.csv', index=False)
        return JSONResponse(content={"message": "Student deleted successfully","data":dlt_df.to_dict(orient="records")[0] if not dlt_df.empty else None}, status_code=200)