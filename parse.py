import json
import os
import re


def get_data(path):
    with open(path, "r") as f:
        data = f.read()
    return data


def parse(data):
    lines = data.split("\n")

    # regex
    header_pattern = re.compile(r"No\s+Name\s+\(Start\s+No\.\)\s+Id\s+Rtg\s+Club\s+Total")
    player_pattern = re.compile(r"(?P<no>\d+)\s+(?P<name>.+?)\s+\((?P<start_no>\d+)\)\s+(?P<id>\d+)\s+(?P<rtg>\d+)\s+(?P<club>.*?)\s+(?P<total>\d+(\.\d+)?)")
    result_pattern = re.compile(r"(?P<round>\d+)\:(?P<result>[WDL])")

    # indicate if headers have been found
    headers_found = False
    players = []

    for line in lines:
        if not headers_found:
            # check if the current line contains headers
            if header_pattern.match(line):
                headers_found = True
            continue

        # if headers are found, parse player data
        match = player_pattern.match(line)
        if match:
            player_data = match.groupdict()

            # dictionary for the player
            player_info = {
                "No": int(player_data["no"]),
                "Name": player_data["name"],
                "Start No.": int(player_data["start_no"]),
                "Id": int(player_data["id"]),
                "Rtg": int(player_data["rtg"]),
                "Club": player_data["club"],
                "Total": float(player_data["total"]),
                "Results": []
            }

            # split results by space
            results_section = line[match.end():].strip()
            results = result_pattern.findall(results_section)

            # append players result dict to result list
            for result in results:
                player_info["Results"].append({
                    "Opponent No.": int(result[0]),
                    "Result": result[1]
                })

            # append player to the list
            players.append(player_info)

    return players


def parse_2(data):
    lines = data.split("\n")

    # regex
    header_pattern = re.compile(r"No\s+Name\s+\(Start\s+No\.\)\s+Fed\s+F-Id\s+Id\s+F-Rtg\s+Rtg\s+Club\s+Total")
    player_pattern = re.compile(r"(?P<no>\d+)\s+(?P<name>.+?)\s+\((?P<start_no>\d+)\)\s+(?P<fed>\w+)\s+(?P<f_id>\d+)\s+(?P<id>\d+)\s+(?P<f_rtg>\d+)\s+(?P<rtg>\d+)\s+(?P<club>.+?)\s+(?P<total>\d+(\.\d+)?)")
    result_pattern = re.compile(r"(?P<round>\d+)\:(?P<result>[WDL])")

    # indicate if headers have been found
    headers_found = False
    players = []

    for line in lines:
        if not headers_found:
            # check if the current line contains headers
            if header_pattern.match(line):
                headers_found = True
            continue

        # if headers are found, parse player data
        match = player_pattern.match(line)
        if match:
            player_data = match.groupdict()

            # dictionary for the player
            player_info = {
                "No": int(player_data["no"]),
                "Name": player_data["name"],
                "Start No.": int(player_data["start_no"]),
                "Fed": player_data["fed"],
                "F-Id": int(player_data["f_id"]),
                "Id": int(player_data["id"]),
                "F-Rtg": int(player_data["f_rtg"]),
                "Rtg": int(player_data["rtg"]),
                "Club": player_data["club"],
                "Total": float(player_data["total"]),
                "Results": []
            }

            # split results by space
            results_section = line[match.end():].strip()
            results = result_pattern.findall(results_section)

            # append players result dict to result list
            for result in results:
                player_info["Results"].append({
                    "Opponent No.": int(result[0]),
                    "Result": result[1]
                })

            players.append(player_info)

    return players


def process_files_in_directory(directory):
    # go through all sub dirs
    for root, _, files in os.walk(directory):
        for f in files:
            # if file is a result file
            if f == "result.html":
                file_path = os.path.join(root, f)
                data = get_data(file_path)
                players = parse(data)

                # if no data gets parsed, use parse_2
                if (players == []) and ("<script>" not in data):
                    players = parse_2(data)

                # if data is parsed, write to json
                json_file_path = os.path.splitext(file_path)[0] + ".json"
                with open(json_file_path, "w") as json_file:
                    json.dump(players, json_file, indent=4)


def main():
    directory_path = os.path.join("admin", "millenium", "results")
    process_files_in_directory(directory_path)


if __name__ == "__main__":
    main()