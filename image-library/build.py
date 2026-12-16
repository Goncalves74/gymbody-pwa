#!/usr/bin/env python3
"""Build a public, versioned mirror of existing CC0 image references only.
No customer data, no credentials. No extraction of arbitrary archive paths."""
import argparse, hashlib, io, json, pathlib, re, shutil, tempfile, urllib.request, zipfile

ROOT = pathlib.Path(__file__).resolve().parent
MAX_ARCHIVE = 100 * 1024 * 1024
MAX_IMAGE = 160 * 1024
MAX_TOTAL = 100 * 1024 * 1024
PATH = re.compile(r"images/[a-z0-9][a-z0-9_-]*/(?:start|end|mid|hold)\.webp")
REPO = "hitmanrepo/open-exercise-illustrations"

def validate(cfg):
    assert cfg["schema"] == 1
    source = cfg["source"]
    assert source["repository"] == REPO and source["license"] == "CC0-1.0"
    assert re.fullmatch(r"[a-f0-9]{40}", source["revision"])
    index = cfg["index"]
    assert isinstance(index, dict) and 0 < len(index) <= 2000
    assert all(isinstance(k, str) and k and isinstance(v, list) and 1 <= len(v) <= 3 and all(isinstance(p, str) and PATH.fullmatch(p) for p in v) for k,v in index.items())
    assert all(v in index for v in cfg["aliases"].values())
    assert all(isinstance(v,list) and all(isinstance(x,str) for x in v) for v in cfg["codes"].values())
    return sorted({p for values in index.values() for p in values})

def download(url):
    req = urllib.request.Request(url, headers={"User-Agent":"GymBody-image-library-build/1"})
    with urllib.request.urlopen(req,timeout=60) as response:
        data = response.read(MAX_ARCHIVE+1)
    if len(data)>MAX_ARCHIVE: raise ValueError("Source archive exceeds limit")
    return data

def build(cfg, archive, output):
    paths = validate(cfg)
    with zipfile.ZipFile(io.BytesIO(archive)) as z:
        names = z.namelist()
        prefixes = {n.split("/")[0] for n in names}
        if len(prefixes)!=1: raise ValueError("Unexpected archive root")
        prefix = prefixes.pop()+"/"
        license_data = z.read(prefix+"LICENSE")
        if b"CC0 1.0 Universal" not in license_data: raise ValueError("License not verified")
        assets, missing, total = {}, [], 0
        with tempfile.TemporaryDirectory() as tmp:
            stage = pathlib.Path(tmp)
            for path in paths:
                try: info=z.getinfo(prefix+path)
                except KeyError:
                    missing.append(path); continue
                if not 16 <= info.file_size <= MAX_IMAGE:
                    missing.append(path); continue
                data=z.read(info)
                if data[:4]!=b"RIFF" or data[8:12]!=b"WEBP":
                    missing.append(path); continue
                digest=hashlib.sha256(data).hexdigest()
                target="assets/"+digest+".webp"
                dest=stage/target
                if not dest.exists():
                    dest.parent.mkdir(parents=True,exist_ok=True)
                    dest.write_bytes(data); total+=len(data)
                assets[path]={"file":target,"bytes":len(data),"sha256":digest}
                if total>MAX_TOTAL: raise ValueError("Library exceeds size limit")
            if not assets: raise ValueError("No verified assets retrieved; keep previous publication")
            manifest={**cfg,"assets":assets}
            (stage/"manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,separators=(",",":")),encoding="utf-8")
            (stage/"LICENSE-CC0.txt").write_bytes(license_data)
            report={"exerciseMappings":len(cfg["index"]),"mappedExercises":sum(any(p in assets for p in v) for v in cfg["index"].values()),"referencedFiles":len(paths),"publishedFiles":len(assets),"uniqueBytes":total,"missingPaths":missing,"source":cfg["source"]}
            (stage/"coverage.json").write_text(json.dumps(report,indent=2,ensure_ascii=False),encoding="utf-8")
            output.mkdir(parents=True,exist_ok=True)
            if (output/"assets").exists(): shutil.rmtree(output/"assets")
            for child in stage.iterdir():
                if child.is_dir(): shutil.copytree(child,output/child.name)
                else: shutil.copy2(child,output/child.name)
            print(json.dumps(report,ensure_ascii=False))

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--check",action="store_true")
    parser.add_argument("--archive",type=pathlib.Path)
    parser.add_argument("--output",type=pathlib.Path,default=ROOT)
    args=parser.parse_args()
    cfg=json.loads((ROOT/"catalog.json").read_text(encoding="utf-8"))
    paths=validate(cfg)
    if args.check:
        print(f"Valid catalog: {len(cfg['index'])} mappings; {len(paths)} referenced files")
        return
    archive=args.archive.read_bytes() if args.archive else download(f"https://codeload.github.com/{REPO}/zip/{cfg['source']['revision']}")
    build(cfg,archive,args.output)
if __name__=="__main__": main()
