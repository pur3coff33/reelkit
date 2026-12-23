# Installs the MakeHuman asset packs (downloaded into .state/tools/dl) into MPFB's user data, the way MPFB's own
# "load pack" button does. Run headless:
#   .state/tools/blender/blender.exe -b --python apps/ozone/people/install_packs.py -- .state/tools/dl/*.zip
import importlib
import sys

# Installed as an extension, MPFB is the package bl_ext.user_default.mpfb.
_mpfb = "bl_ext.user_default.mpfb"
AssetService = importlib.import_module(_mpfb + ".services.assetservice").AssetService
LocationService = importlib.import_module(_mpfb + ".services.locationservice").LocationService

zips = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
target = LocationService.get_user_data()
print("MPFB user data:", target)
for z in zips:
    if not z.endswith(".zip") or "blender" in z or "mpfb" in z:
        continue
    problem = AssetService.check_asset_pack_zip(z)
    err = AssetService.fix_and_extract_asset_pack_zip(z, target) if problem in (None, "STRUCTURE") else problem
    print("pack", z, "->", err or "installed")
AssetService.rescan_pack_metadata()
print("system assets installed:", AssetService.system_assets_pack_is_installed())
