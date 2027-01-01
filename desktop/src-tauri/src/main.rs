// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    nurb_lib::clean_environment();
    if let Some(code) = nurb_lib::managed_child() {
        std::process::exit(code);
    }
    nurb_lib::run()
}
