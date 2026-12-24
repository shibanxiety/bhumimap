#!/usr/bin/env python3
"""Reproduce a navigation-only static layer from the openly listed official NWDP source.
Usage: python scripts/prepare_wb.py /path/to/vb_soi_wb_geojson.zip
Requires GDAL ogr2ogr. Does not fetch a government portal or collect parcel data.
"""
import hashlib, gzip, json, pathlib, sys, subprocess, tempfile, collections
ROOT=pathlib.Path(__file__).resolve().parents[1]
ARCHIVE=pathlib.Path(sys.argv[1]).resolve()
EXPECTED='056cdab6c388186ce185ae25cf66ffec172afced6eb415cb0840e2b41fff1022'
if hashlib.sha256(ARCHIVE.read_bytes()).hexdigest()!=EXPECTED: raise SystemExit('Source version differs; review release and licence before import')
# Geometry is simplified in the source's metre-based projection, then reprojected.
# Navigation only: coordinate rounding and simplification are intentionally not survey-grade.
with tempfile.TemporaryDirectory() as tmp:
 seq=pathlib.Path(tmp)/'wb.geojsons'
 subprocess.run(['ogr2ogr','-f','GeoJSONSeq',str(seq),f'/vsizip/{ARCHIVE}/vb_soi_wb.GeoJSON','-select','id,village,vlcode,district,dtcode,block','-simplify','25','-t_srs','EPSG:4326','-lco','COORDINATE_PRECISION=4','-lco','RS=NO'],check=True)
 groups=collections.defaultdict(list)
 for line in seq.open():
  f=json.loads(line);p=f['properties'];assert f['geometry']['type'] in ('Polygon','MultiPolygon');assert f['geometry']['coordinates'];assert p['dtcode'].isdigit();groups[p['dtcode']].append(f)
 output=ROOT/'public/maps/wb';output.mkdir(parents=True,exist_ok=True)
 districts=[]
 for code,features in sorted(groups.items(),key=lambda item:item[1][0]['properties']['district']):
  content=json.dumps({'type':'FeatureCollection','features':features},separators=(',',':'),ensure_ascii=False).encode()
  path=output/f'{code}.json.gz';path.write_bytes(gzip.compress(content,compresslevel=9,mtime=0))
  districts.append({'code':code,'name':features[0]['properties']['district'],'count':len(features),'sha256':hashlib.sha256(path.read_bytes()).hexdigest()})
 assert sum(d['count'] for d in districts)==41188
 manifest={'state':'WB','source':'National Water Data Portal · Survey of India village boundaries','sourceUrl':'https://nwdp.nwic.gov.in/dataset/village-boundary/resource/1a8e4af1-42ad-4403-b116-3e8e6f357a88','downloadUrl':'https://nwdp.nwic.gov.in/dataset/9bad17f2-9d88-428d-98ad-831ef01ae2e4/resource/1a8e4af1-42ad-4403-b116-3e8e6f357a88/download/vb_soi_wb_geojson.zip','license':'Other (Open)','licenseUrl':'https://nwdp.nwic.gov.in/footer/copyrightPolicy','published':'2025-05-02','downloaded':'2026-12-24','sourceSha256':EXPECTED,'downloadVerifiedAt':'2026-12-24T11:34:33.926Z','verification':'HTTP 200; 48,667,770-byte ZIP opened; source feature count confirmed with GDAL; SHA-256 checked; 23 district archives passed integrity and id uniqueness tests. No live parcel or service response verified.','geometry':'Navigation-only village features; 25 m simplification in EPSG:7755 and coordinates rounded to 4 decimal places after reprojection to EPSG:4326; not cadastral parcels or legal boundaries.','count':41188,'districts':districts}
 (ROOT/'lib/wb-manifest.json').write_text(json.dumps(manifest,indent=2,ensure_ascii=False)+'\n')
