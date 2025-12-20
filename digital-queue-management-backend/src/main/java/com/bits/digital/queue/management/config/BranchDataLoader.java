package com.bits.digital.queue.management.config;

import com.bits.digital.queue.management.entity.Branch;
import com.bits.digital.queue.management.repository.BranchRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
@Profile("!test")
public class BranchDataLoader implements CommandLineRunner {

    private final BranchRepository branchRepository;

    public BranchDataLoader(BranchRepository branchRepository) {
        this.branchRepository = branchRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        long count = branchRepository.count();
        System.out.println("BranchDataLoader: existing branch count=" + count);

        // Prepare master list of branches to ensure missing ones are inserted
        List<Branch> branches = new ArrayList<>();
        branches.add(build("SBI MG Road Branch", "123 MG Road, Bengaluru, Karnataka 560001", 60));
        branches.add(build("SBI Connaught Place Branch", "45 Janpath, Connaught Place, New Delhi 110001", 75));
        branches.add(build("SBI Bandra West Branch", "12 Linking Road, Bandra West, Mumbai, Maharashtra 400050", 68));
        branches.add(build("SBI Park Street Branch", "88 Park Street, Kolkata, West Bengal 700016", 52));
        branches.add(build("SBI T. Nagar Branch", "27 North Usman Road, T. Nagar, Chennai, Tamil Nadu 600017", 57));
        branches.add(build("SBI Banjara Hills Branch", "9 Road No. 1, Banjara Hills, Hyderabad, Telangana 500034", 63));

        branches.add(build("HDFC Indiranagar Branch", "501 100 Feet Road, Indiranagar, Bengaluru, Karnataka 560038", 54));
        branches.add(build("HDFC Karol Bagh Branch", "210 Ajmal Khan Road, Karol Bagh, New Delhi 110005", 49));
        branches.add(build("HDFC Powai Branch", "3 Hiranandani Gardens, Powai, Mumbai, Maharashtra 400076", 66));
        branches.add(build("HDFC Salt Lake Branch", "BF-12 Sector 1, Salt Lake, Kolkata, West Bengal 700064", 58));
        branches.add(build("HDFC Velachery Branch", "14 Velachery Main Road, Chennai, Tamil Nadu 600042", 47));
        branches.add(build("HDFC Gachibowli Branch", "55 ISB Road, Gachibowli, Hyderabad, Telangana 500032", 62));

        branches.add(build("ICICI Whitefield Branch", "76 Main Road, Whitefield, Bengaluru, Karnataka 560066", 53));
        branches.add(build("ICICI Saket Branch", "D-12 Mehrauli Road, Saket, New Delhi 110017", 61));
        branches.add(build("ICICI Andheri East Branch", "21 MIDC Central Rd, Andheri East, Mumbai, Maharashtra 400093", 64));
        branches.add(build("ICICI Ballygunge Branch", "19 Dover Lane, Ballygunge, Kolkata, West Bengal 700019", 50));
        branches.add(build("ICICI Anna Nagar Branch", "102 2nd Ave, Anna Nagar, Chennai, Tamil Nadu 600040", 56));
        branches.add(build("ICICI Kukatpally Branch", "6 Vivekananda Nagar, Kukatpally, Hyderabad, Telangana 500072", 59));

        branches.add(build("PNB Jayanagar Branch", "33 4th T Block, Jayanagar, Bengaluru, Karnataka 560041", 48));
        branches.add(build("PNB Dwarka Sector 6 Branch", "A-9 Sector 6, Dwarka, New Delhi 110075", 70));
        branches.add(build("PNB Dadar Branch", "77 Ranade Road, Dadar, Mumbai, Maharashtra 400028", 52));
        branches.add(build("PNB Howrah Maidan Branch", "5 Grand Trunk Rd, Howrah Maidan, Howrah, West Bengal 711101", 46));
        branches.add(build("PNB Tondiarpet Branch", "8 Ennore High Rd, Tondiarpet, Chennai, Tamil Nadu 600081", 44));
        branches.add(build("PNB Secunderabad Branch", "18 Sardar Patel Rd, Secunderabad, Telangana 500003", 58));

        branches.add(build("BoB Rajajinagar Branch", "120 Dr. Rajkumar Road, Rajajinagar, Bengaluru, Karnataka 560010", 51));
        branches.add(build("BoB Lajpat Nagar Branch", "E-12 Central Market, Lajpat Nagar, New Delhi 110024", 60));
        branches.add(build("BoB Borivali West Branch", "4 Chandavarkar Rd, Borivali West, Mumbai, Maharashtra 400092", 55));
        branches.add(build("BoB New Town Branch", "CA-22 Action Area I, New Town, Kolkata, West Bengal 700156", 49));
        branches.add(build("BoB Nungambakkam Branch", "36 College Rd, Nungambakkam, Chennai, Tamil Nadu 600006", 57));
        branches.add(build("BoB Madhapur Branch", "12 Kavuri Hills, Madhapur, Hyderabad, Telangana 500081", 62));

        // Collect existing names (case-insensitive) to avoid duplicates
        List<Branch> existing = branchRepository.findAll();
        java.util.Set<String> existingNames = new java.util.HashSet<>();
        for (Branch b : existing) {
            if (b.getName() != null) existingNames.add(b.getName().trim().toLowerCase());
        }

        List<Branch> toInsert = new ArrayList<>();
        for (Branch b : branches) {
            String n = b.getName() == null ? "" : b.getName().trim().toLowerCase();
            if (!existingNames.contains(n)) {
                toInsert.add(b);
            }
        }

        if (toInsert.isEmpty()) {
            System.out.println("BranchDataLoader: no missing branches to insert.");
        } else {
            branchRepository.saveAll(toInsert);
            System.out.println("BranchDataLoader: inserted " + toInsert.size() + " missing branches.");
        }
    }

    private Branch build(String name, String address, Integer capacity) {
        Branch b = new Branch();
        b.setName(name);
        b.setAddress(address);
        b.setCapacity(capacity);
        return b;
    }
}
