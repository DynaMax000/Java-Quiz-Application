package com.quizapp.quizapp.dto;

import java.util.List;

import jakarta.validation.constraints.NotEmpty;

public class ImportBankItemsRequest {

    @NotEmpty
    private List<String> itemIds;

    public List<String> getItemIds() {
        return itemIds;
    }

    public void setItemIds(List<String> itemIds) {
        this.itemIds = itemIds;
    }
}
