import re
import sys

# python solve.py ../access.log

filename = sys.argv[1]

pat = re.compile(r'GET /check/(\d+)/flag\.txt\?query=(\S+) HTTP/1\.1" 200 ')
found = ""
for line in open(filename, encoding="utf8"):
    m = pat.search(line)
    if m:
        found +=  m.group(2)
print(found)

# Перевести в формат можно либо зная формат vsosh{...} 
# Либо через бурп
# Либо можно было помнить как это делать в питоне, но как будто бы гроб)
