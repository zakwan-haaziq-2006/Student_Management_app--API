from pydantic import BaseModel,Field
from typing import Optional,Annotated,Literal

class Student(BaseModel):
    StudentID : Annotated[int,Field(...,alias="StudentID",description="Unique identifier for each student")]


class StudentUpdate(BaseModel):
    StudentID : Annotated[int,Field(..., alias="StudentID", description="Unique identifier for each student")]
    CGPA :  Annotated[float,Field(..., alias="CGPA", description="Cumulative Grade Point Average of the student")]
    Internships : Annotated[int,Field(..., alias="Internships", description="Number of internships completed by the student")]
    Projects : Annotated[int,Field(..., alias="Projects", description="Number of projects completed by the student")]
    Workshops_Certifications : Annotated[int,Field(..., alias="Workshops/Certifications", description="Number of workshops/certifications completed by the student")]
    AptitudeTestScore : Annotated[int,Field(..., alias="Aptitude Test Score", description="Score obtained by the student in the aptitude test")]
    SoftSkillsRating : Annotated[int,Field(..., alias="Soft Skills Rating", description="Rating given by the student for soft skills")]
    ExtracurricularActivities : Annotated[Literal['Yes','No'],Field(..., alias="Extracurricular Activities", description="Number of extracurricular activities completed by the student")]
    PlacementTraining : Annotated[Literal['Yes','No'],Field(..., alias="Placement Training", description="Number of placement training sessions attended by the student")]
    SSC_Marks : Annotated[int,Field(..., alias="SSC Marks", description="Marks obtained by the student in SSC")]
    HSC_Marks : Annotated[int,Field(..., alias="HSC Marks", description="Marks obtained by the student in HSC")]
    PlacementStatus : Annotated[Literal['Placed','Not Placed'],Field(..., alias="Placement Status", description="Placement status of the student")]


class StudentUpdatePut(BaseModel):
    CGPA :  Optional[Annotated[float,Field(..., alias="CGPA", description="Cumulative Grade Point Average of the student")]] = None
    Internships : Optional[Annotated[int,Field(..., alias="Internships", description="Number of internships completed by the student")]] = None
    Projects : Optional[Annotated[int,Field(..., alias="Projects", description="Number of projects completed by the student")]] = None
    Workshops_Certifications : Optional[Annotated[int,Field(..., alias="Workshops/Certifications", description="Number of workshops/certifications completed by the student")]] = None
    AptitudeTestScore : Optional[Annotated[int,Field(..., alias="Aptitude Test Score", description="Score obtained by the student in the aptitude test")]] = None
    SoftSkillsRating : Optional[Annotated[int,Field(..., alias="Soft Skills Rating", description="Rating given by the student for soft skills")]] = None
    ExtracurricularActivities : Optional[Annotated[Literal['Yes','No'],Field(..., alias="Extracurricular Activities", description="Number of extracurricular activities completed by the student")]] = None
    PlacementTraining : Optional[Annotated[Literal['Yes','No'],Field(..., alias="Placement Training", description="Number of placement training sessions attended by the student")]] = None
    SSC_Marks : Optional[Annotated[int,Field(..., alias="SSC Marks", description="Marks obtained by the student in SSC")]] = None
    HSC_Marks : Optional[Annotated[int,Field(..., alias="HSC Marks", description="Marks obtained by the student in HSC")]] = None
    PlacementStatus : Optional[Annotated[Literal['Placed','Not Placed'],Field(..., alias="Placement Status", description="Placement status of the student")]] = None