"""Build the Narra grammar and package its queries."""

from pathlib import Path
from sysconfig import get_config_var

from setuptools import Extension, find_packages, setup
from setuptools.command.bdist_wheel import bdist_wheel
from setuptools.command.build import build
from setuptools.command.build_ext import build_ext
from setuptools.command.egg_info import egg_info


class Build(build):
    """Include query files in the built package."""

    def run(self) -> None:
        """Copy queries before building."""
        dest = Path(self.build_lib) / "tree_sitter_narra" / "queries"
        self.copy_tree("queries", str(dest))
        super().run()


class BuildExt(build_ext):
    """Configure the grammar's C extension."""

    def build_extension(self, ext: Extension) -> None:
        """Set compiler flags and configure the Python ABI."""
        if self.compiler.compiler_type != "msvc":
            ext.extra_compile_args = ["-std=c11", "-fvisibility=hidden"]
        else:
            ext.extra_compile_args = ["/std:c11", "/utf-8"]
        if ext.py_limited_api:
            ext.define_macros.append(("Py_LIMITED_API", "0x030A0000"))
        super().build_extension(ext)


class BdistWheel(bdist_wheel):
    """Tag non-free-threaded wheels for the stable Python ABI."""

    def get_tag(self) -> tuple[str, str, str]:
        """Return the wheel's interpreter, ABI and platform tags."""
        python, abi, platform = super().get_tag()
        if python.startswith("cp") and not get_config_var("Py_GIL_DISABLED"):
            python, abi = "cp310", "abi3"
        return python, abi, platform


class EggInfo(egg_info):
    """Include grammar sources and queries in source distributions."""

    def find_sources(self) -> None:
        """Add grammar sources and queries to the source list."""
        super().find_sources()
        self.filelist.recursive_include("queries", "*.scm")
        self.filelist.include("src/tree_sitter/*.h")
        self.filelist.include("src/*.c")


setup(
    packages=find_packages("bindings/python"),
    package_dir={"": "bindings/python"},
    package_data={
        "tree_sitter_narra": ["*.pyi", "py.typed"],
        "tree_sitter_narra.queries": ["*.scm"],
    },
    ext_package="tree_sitter_narra",
    ext_modules=[
        Extension(
            name="_binding",
            sources=[
                "bindings/python/tree_sitter_narra/binding.c",
                "src/parser.c",
                "src/scanner.c",
            ],
            define_macros=[
                ("PY_SSIZE_T_CLEAN", None),
                ("TREE_SITTER_HIDE_SYMBOLS", None),
            ],
            include_dirs=["src"],
            py_limited_api=not get_config_var("Py_GIL_DISABLED"),
        )
    ],
    cmdclass={
        "build": Build,
        "build_ext": BuildExt,
        "bdist_wheel": BdistWheel,
        "egg_info": EggInfo,
    },
    zip_safe=False,
)
