import pandas as pd

df = pd.read_csv('placementdata.csv')

print(df[df['StudentID'] == 808000])