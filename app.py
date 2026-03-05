import sys
import json
import time

def solve_partition_brute_force(S):
    start_time = time.perf_counter()
    iterations = 0
    total_sum = sum(S)
    n = len(S)
    
    # We don't even check parity for early exit, just run brute force
    target = total_sum / 2
    found_solution = False
    final_set_a = []
    
    tree_root = {
        "id": "bf_root",
        "name": f"Akar Brute-Force",
        "desc": f"Mencari target {target} langsung dari indeks 0, komputasi buta (tanpa pruning/sorting)",
        "status": "info",
        "children": []
    }
    node_id_counter = 1
    MAX_NODES = 500
    tree_truncated = False
    
    def backtrack(index, current_sum, current_set, parent_node, action_taken):
        nonlocal found_solution, final_set_a, iterations, node_id_counter, tree_truncated
        iterations += 1
        
        current_node = None
        if node_id_counter <= MAX_NODES and parent_node is not None:
            current_node = {
                "id": f"bf_node_{node_id_counter}",
                "name": f"[{iterations}] {action_taken}",
                "desc": f"Total: {current_sum} | Isi: {current_set}",
                "status": "info",
                "children": []
            }
            node_id_counter += 1
            parent_node["children"].append(current_node)
        elif not tree_truncated and parent_node is not None:
            tree_truncated = True
            parent_node["children"].append({
                "id": "bf_trunc",
                "name": "... CABANG MELEDAK",
                "desc": "DFS terlalu dalam, visualisasi dipotong untuk menghemat memori",
                "status": "error",
                "children": []
            })
            
        if found_solution:
            return
            
        if current_sum == target:
            found_solution = True
            final_set_a = current_set.copy()
            if current_node:
                 current_node["status"] = "success"
                 current_node["name"] += " (Target Tercapai!)"
            return
            
        if index >= n:
            if current_node:
                 current_node["status"] = "error"
                 current_node["name"] += " (Mentok/Backtrack)"
            return
            
        # Pilihan 1: Masukkan
        current_set.append(S[index])
        backtrack(index + 1, current_sum + S[index], current_set, current_node, f"+ Tambah {S[index]}")
        current_set.pop()
        
        # Pilihan 2: Jangan masukkan
        if not found_solution:
            backtrack(index + 1, current_sum, current_set, current_node, f"~ Abaikan {S[index]}")

    # Brute force starts from index 0
    backtrack(0, 0, [], tree_root, "Cek Indeks 0")
    
    end_time = time.perf_counter()
    time_ms = round((end_time - start_time) * 1000, 3)
    
    if found_solution:
         set_b = S.copy()
         for element in final_set_a:
             set_b.remove(element)
         return {
            "solution_found": True,
            "set_a": final_set_a,
            "set_b": set_b,
             "sum_a": sum(final_set_a),
             "sum_b": sum(set_b),
            "time_ms": time_ms,
            "iterations": iterations,
            "tree": tree_root
         }
    else:
         return {
            "solution_found": False,
            "set_a": [],
            "set_b": [],
            "sum_a": 0,
            "sum_b": 0,
            "time_ms": time_ms,
            "iterations": iterations,
            "tree": tree_root
         }

def solve_partition_optimized(S):
    start_time = time.perf_counter()
    steps = []
    
    # 1. Pengecekan Paritas
    total_sum = sum(S)
    is_even = total_sum % 2 == 0
    paritas_status = "Genap" if is_even else "Ganjil"
    steps.append({
        "title": "1. Pengecekan Paritas (Parity Check)",
        "description": f"Total jumlahan semua angka adalah {total_sum} ({paritas_status}). {'Karena genap, secara teoritis BISA dibagi 2. Proses dilanjutkan.' if is_even else 'Karena ganjil, MUSTAHIL bisa dibagi menjadi 2 himpunan bulat yang sama. Pencarian Dihentikan.'}",
        "status": "success" if is_even else "error"
    })

    if not is_even:
        end_time = time.perf_counter()
        return {
            "solution_found": False, "set_a": [], "set_b": [], "sum_a": 0, "sum_b": 0,
            "time_ms": round((end_time - start_time) * 1000, 3), "iterations": 0, "steps": steps
        }

    # 2. Target Nilai
    target = total_sum // 2

    # 3. Pengurutan Menurun (Descending Sort)
    S_sorted = sorted(S, reverse=True)
    steps.append({
        "title": "2. Pengurutan Menurun (Descending Sort)",
        "description": f"Mengurutkan himpunan dari yang terbesar untuk mempercepat pencapaian target. Hasil: {S_sorted}",
        "status": "info"
    })

    # 4. Fiksasi Elemen Pertama
    if not S_sorted:
        end_time = time.perf_counter()
        return {
            "solution_found": False, "set_a": [], "set_b": [], "sum_a": 0, "sum_b": 0,
            "time_ms": round((end_time - start_time) * 1000, 3), "iterations": 0, "steps": steps
        }
        
    set_a = [S_sorted[0]]
    steps.append({
        "title": "3. Fiksasi Elemen Pertama",
        "description": f"Sebagai optimasi dari bentuk simetris, Angka terbesar ({S_sorted[0]}) wajib dikunci pada Himpunan A.",
        "status": "info"
    })

    tree_root = {
        "id": "root",
        "name": f"Akar DFS (Fiksasi {S_sorted[0]})",
        "desc": f"Mencari sisa target {target - S_sorted[0]} ke dalam Set A",
        "status": "info",
        "children": []
    }
    
    n = len(S_sorted)
    found_solution = False
    final_set_a = []
    iterations = 0
    node_id_counter = 1

    def backtrack(index, current_sum, current_set, parent_node, action_taken):
        nonlocal found_solution, final_set_a, iterations, node_id_counter
        iterations += 1
        
        current_node = {
            "id": f"node_{node_id_counter}",
            "name": f"[{iterations}] {action_taken}",
            "desc": f"Total: {current_sum} | Isi: {current_set}",
            "status": "info",
            "children": []
        }
        node_id_counter += 1
        parent_node["children"].append(current_node)
        
        # 5. Pemangkasan (Pruning)
        if current_sum > target or found_solution:
            if current_sum > target:
                 current_node["status"] = "error"
                 current_node["name"] += " (Pruning)"
                 current_node["desc"] += f" -> Melebihi target {target}!"
            return
        
        if current_sum == target:
            found_solution = True
            final_set_a = current_set.copy()
            current_node["status"] = "success"
            current_node["name"] += " (Target Tercapai!)"
            current_node["desc"] += f" -> Ketemu {target}"
            return
            
        if index >= n:
            current_node["status"] = "error"
            current_node["name"] += " (Backtrack)"
            current_node["desc"] += " -> Kehabisan angka dicoba"
            return
            
        # Pilihan 1: Masukkan elemen saat ini ke Himpunan A
        current_set.append(S_sorted[index])
        backtrack(index + 1, current_sum + S_sorted[index], current_set, current_node, f"+ Tambah {S_sorted[index]}")
        current_set.pop() # Backtrack
        
        # Pilihan 2: Jangan masukkan elemen saat ini ke Himpunan A (berarti ke Himpunan B)
        if not found_solution:
            backtrack(index + 1, current_sum, current_set, current_node, f"~ Abaikan {S_sorted[index]}")

    # Mulai pencarian dari indeks 1 (karena indeks 0 sudah difiksasi di Himpunan A)
    backtrack(1, S_sorted[0], set_a, tree_root, "Cek Angka Kedua")
    
    end_time = time.perf_counter()
    time_ms = round((end_time - start_time) * 1000, 3)

    if found_solution:
        # Susun sisa elemen untuk Himpunan B
        set_b = S_sorted.copy()
        for element in final_set_a:
            set_b.remove(element)
            
        return {
            "solution_found": True,
            "set_a": final_set_a,
            "set_b": set_b,
            "sum_a": sum(final_set_a),
            "sum_b": sum(set_b),
            "time_ms": time_ms,
            "iterations": iterations,
            "steps": steps,
            "tree": tree_root
        }
    else:
        return {
            "solution_found": False, "set_a": [], "set_b": [], "sum_a": 0, "sum_b": 0,
            "time_ms": time_ms, "iterations": iterations, "steps": steps, "tree": tree_root
        }

if __name__ == "__main__":
    try:
        # Read from stdin
        input_data = sys.stdin.read()
        numbers = json.loads(input_data).get("numbers", [])
        
        # Run both calculations
        optimized_result = solve_partition_optimized(numbers)
        brute_force_result = solve_partition_brute_force(numbers)
        
        # Combine results into one payload
        combined_result = {
            "optimized": optimized_result,
            "brute_force": brute_force_result
        }
        
        # Print JSON to stdout
        print(json.dumps(combined_result))
    except Exception as e:
        print(json.dumps({"error": str(e)}), file=sys.stderr)
        sys.exit(1)
