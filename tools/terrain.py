"""Rebuild the signed, quarter-metre local elevation grid from Copernicus GLO-30.
Python 3, numpy, scipy, Pillow. Raw data is cached outside the distributable site.
See public/DATA.txt for the licence and attribution for adapted data.
"""
from pathlib import Path
from urllib.request import urlretrieve
import hashlib,json,sys
import numpy as np
from scipy.ndimage import map_coordinates
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
CACHE=Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/'.dem-cache'
CACHE.mkdir(exist_ok=True,parents=True)
emei=json.loads((ROOT/'package.json').read_text(encoding='utf-8-sig'))['name']=='emeishan-3d'
lat,lon,metres,datum=(29.5231,103.33676,96900,3077) if emei else (42.006,128.057,82800,2189)
def load(n,e):
    local=CACHE/f'N{n}E{e}.tif'
    if not local.exists():
        item=f'Copernicus_DSM_COG_10_N{n}_00_E{e}_00_DEM'
        urlretrieve(f'https://copernicus-dem-30m.s3.amazonaws.com/{item}/{item}.tif',local)
    with Image.open(local) as im:
        assert im.size==(3600,3600)
        return np.array(im)
# Samples are grid points including the north and west edges.
if emei:
    d=load(29,103)
    north,west=30,103
else:
    d=np.block([[load(42,127),load(42,128)],[load(41,127),load(41,128)]])
    north,west=43,127
axis=np.arange(-18432,18433,24)
z=(north-lat+axis/111100)*3600
x=(lon-west+axis/metres)*3600
h=map_coordinates(d,np.meshgrid(z,x,indexing='ij'),order=1)
assert np.isfinite(h).all() and (h>0).all()
if not emei:
    # The flattened lake has no surveyed bathymetry. Lower the surface just
    # enough to separate the animated water from the source height grid.
    lake=(np.abs(h-2188.5)<.2)&(np.abs(axis[:,None])<2490)&(np.abs(axis)<2150)
    h[lake]=2184
file=ROOT/'public'/'terrain.bin'
np.rint((h-datum)*4).astype('<i2').tofile(file)
print(h.shape, h.min(),h.max(),hashlib.sha256(file.read_bytes()).hexdigest())
